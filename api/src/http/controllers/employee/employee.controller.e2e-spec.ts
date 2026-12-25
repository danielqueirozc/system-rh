import { AppModule } from "@/app.module"
import { PrismaService } from "@/database/prisma/prisma.service"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from 'supertest'
import { getAuthToken } from "../../../../test/utils/get-auth-token"

describe("Employee", () => {
  let app: INestApplication
  let prisma: PrismaService
  let token: string

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleRef.createNestApplication()
    prisma = moduleRef.get(PrismaService)

    await app.init()

    token = await getAuthToken({ app, prisma, role: 'ADMIN' })
  })

  afterAll(async () => {
    await app.close()
  })

  test('[POST] /employee', async () => {
    const response = await request(app.getHttpServer())
      .post('/employee')
      .set('Authorization', `Bearer ${token}`)
      .send({
      name: 'Mario Kart',
      email: 'mario@kart.com',
      phone: '40028921',
      function: 'Encanador',
      status: 'ACTIVE'
    })

    expect(response.statusCode).toBe(201)
  })

  test('[PUT] /employee', async () => {
    const createEmployee = await prisma.employee.create({
      data: {
        name: 'John Doe',
        email: 'john@doe.com',
        phone: '40028922',
        function: 'Pintor',
        status: 'ACTIVE',
      }
    })

    const response = await request(app.getHttpServer())
      .put('/employee')
      .set('Authorization', `Bearer ${token}`)
      .send({
      id: createEmployee.id,
      name: 'John Doe Editado',
      email: 'john@doe.com',
      phone: '40028922',
      function: 'Eletricista',
      status: 'VACATION',
    })

    expect(response.statusCode).toBe(200)
    expect(response.body.employee).toMatchObject({
      name: 'John Doe Editado',
      function: 'Eletricista',
      status: 'VACATION',
    })
  })

  test('[DELETE] /employee', async () => {
    const employee = await prisma.employee.create({
      data: {
        name: 'John Doe',
        email: 'john@doee.com',
        phone: '40028927',
        function: 'Pintor',
        status: 'ACTIVE',
      }
    })

    const response = await request(app.getHttpServer())
      .delete(`/employee/${employee.id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(response.statusCode).toBe(204)
  })

  test('[DELETE] /employee keeps appointments and removes services', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'jao',
        email: 'jaopichau@gmail.com',
        phone: '45335834',
        address: 'Rua dos alfinetes 328'
      }
    })

    const service = await prisma.service.create({
      data: { name: 'Pintura', description: 'Pintura interna e externa' },
    })

    const employee = await prisma.employee.create({
      data: {
        name: 'Fernanda Oliveira',
        function: 'Pintora',
        status: 'ACTIVE',
        email: 'fernanda.oliveira@avila.com',
        phone: '(11) 91111-0005',
      },
    })

    await prisma.employeeService.create({
      data: {
        employeeId: employee.id,
        serviceId: service.id,
      }
    })

    const appointment = await prisma.appointment.create({
      data: {
        serviceDate: new Date(),
        status: "CONFIRMED",
        description: 'Pintar 2 quartos',
        clientId: client.id,
        serviceId: service.id,
        employeeId: employee.id,
      }
    })

    
    const deleteEmployee = await request(app.getHttpServer())
    .delete(`/employee/${employee.id}`)
    .set('Authorization', `Bearer ${token}`)

    const employeeServiceCount = await prisma.employeeService.count({
      where: {
        employeeId: employee.id
      }
    })

    const appointmentOnDatabase = await prisma.appointment.findUnique({
      where: {
        id: appointment.id
      }
    })

    expect(deleteEmployee.statusCode).toBe(204)
    expect(employeeServiceCount).toBe(0)
    expect(appointmentOnDatabase).toMatchObject({
      employeeId: null
    })
    
  })
})
