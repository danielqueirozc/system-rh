import { AppModule } from "@/app.module"
import { PrismaService } from "@/database/prisma/prisma.service"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from 'supertest'
import { getAuthToken } from "../../../../test/utils/get-auth-token"
import { EmailService } from "@/email/email.service"

describe("Appointment", () => {
  let app: INestApplication
  let prisma: PrismaService
  let token: string

  const sendEmailMock = vi.fn().mockResolvedValue(undefined)
  let service: Awaited<ReturnType<PrismaService['service']['create']>>
  let employee: Awaited<ReturnType<PrismaService['employee']['create']>>

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EmailService)// trocar esse
      .useValue({ sendAppointmentConfirmation: sendEmailMock }) // por esse
      .compile()

    app = moduleRef.createNestApplication() // cria o app http
    prisma = moduleRef.get(PrismaService) // pega o prisma para usar no teste

    await app.init()

    token = await getAuthToken({ app, prisma, role: 'ADMIN' })

    service = await prisma.service.create({
      data: { name: 'Pintura', description: 'Pintura interna e externa' },
    })

    employee = await prisma.employee.create({
      data: {
        name: 'Fernanda Oliveira',
        function: 'Pintora',
        status: 'ACTIVE',
        email: 'fernanda.oliveira@avila.com',
        phone: '(11) 91111-0005',
      },
    })

    await prisma.employeeService.create({
      data: { employeeId: employee.id, serviceId: service.id },
    })
  })

  afterAll(async () => {
    await app.close()
  })

  test('[POST] /appointment', async () => {
    const response = await request(app.getHttpServer()).post('/appointment').send({
      serviceName: 'Pintura',
      serviceDate: new Date(),
      clientName: 'Thiago',
      clientEmail: 'thiago@test.com',
      clientPhone: '40028922',
      clientAddress: 'Rua 1',
    })

    expect(response.statusCode).toBe(201)
    expect(sendEmailMock).toHaveBeenCalledOnce()
  })

    // client
  test('[PUT] /appointment', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'Roberto',
        email: 'roberto@test.com',
        phone: '40099999',
        address: 'Rua 2',
        status: 'ACTIVE',
      },
    })

    // system
    const appointment = await prisma.appointment.create({
      data: {
        clientId: client.id,
        serviceId: service.id,
        employeeId: employee.id,
        status: 'PENDING',
        serviceDate: new Date(),
      },
    })

    const response = await request(app.getHttpServer())
      .put('/appointment')
      .set('Authorization', `Bearer ${token}`)
      .send({
      id: appointment.id,
      status: 'CONFIRMED',
      date: new Date(),
      description: 'Confirmado por telefone',
    })

    expect(response.statusCode).toBe(200)
  })

  // system
  test('[POST] /appointment/admin', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'Larissa',
        email: 'larissa@test.com',
        phone: '40088888',
        address: 'Rua 3',
        status: 'ACTIVE',
      },
    })

    const response = await request(app.getHttpServer())
      .post('/appointment/admin')
      .set('Authorization', `Bearer ${token}`)
      .send({
      clientId: client.id,
      serviceName: 'Pintura',
      employeeId: employee.id,
      serviceDate: new Date(),
      description: 'Agendado pelo funcionário',
    })

    expect(response.statusCode).toBe(201)
  })

  test('[POST] /appointment does not overwrite existing client data', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'flavin do pneu',
        email: 'flavin@test.com',
        phone: '45335830',
        address: 'Rua 28',
        status: 'ACTIVE',
      },
    })

    const response = await request(app.getHttpServer()).post('/appointment').send({
      serviceName: 'Pintura',
      serviceDate: new Date(),
      clientName: 'Matias',
      clientEmail: 'flavin@test.com',
      clientPhone: '11964547273',
      clientAddress: 'Rua 111',
    })
   
    const search = await prisma.client.findUnique({
      where: { email: client.email }
    })

    expect(response.statusCode).toBe(201)
    expect(search).toMatchObject({
      name: 'flavin do pneu',
      phone: '45335830',
    })
  })

  test('[POST] /appointment saves description to appointment', async () => {
    const response = await request(app.getHttpServer()).post('/appointment').send({
      serviceName: 'Pintura',
      serviceDate: new Date(),
      clientName: 'Renato',
      clientEmail: 'renatin@test.com',
      clientPhone: '11963360274',
      clientAddress: 'Rua do alfinetes',
      clientDescription: 'pintar a sala de azul'
    })

    const onDatabase = await prisma.appointment.findUnique({
      where: {
        id: response.body.appointment.id
      }
    })

    expect(response.statusCode).toBe(201)
    expect(onDatabase).toMatchObject({
      description: 'pintar a sala de azul',
    })
  })

  test('[POST] /appointment email with the name to register', async () => {
    await prisma.client.create({
      data: {
        name: 'luquinhas do fogao',
        email: 'luquinhas@test.com',
        phone: '45335831',
        address: 'Rua 25',
        status: 'ACTIVE',
      },
    })

    const response = await request(app.getHttpServer()).post('/appointment').send({
      serviceName: 'Pintura',
      serviceDate: new Date(),
      clientName: 'Renato',
      clientEmail: 'luquinhas@test.com',
      clientPhone: '45335831',
      clientAddress: 'Rua 25',
      clientDescription: 'pintar a sala de azul'
    })

    expect(response.statusCode).toBe(201)
    expect(sendEmailMock).toHaveBeenCalledWith(
      'luquinhas@test.com',
      expect.objectContaining({
        clientName: 'luquinhas do fogao'
      })
    )

  })
})
