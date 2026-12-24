import { AppModule } from "@/app.module"
import { PrismaService } from "@/database/prisma/prisma.service"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from 'supertest'
import { getAuthToken } from "../../../../test/utils/get-auth-token"
import { randomUUID } from "node:crypto"

describe('Client (e2e)', () => {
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

  test('[POST] /client', async () => {
    const response = await request(app.getHttpServer())
    .post('/client')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'boris',
      email: 'boris@gmail.com',
      phone: '45335830',
      address: 'Rua dos alfinetes 124'
    })

    expect(response.statusCode).toBe(201)
  })

  test('[GET] /client', async () => {
    const response = await request(app.getHttpServer())
    .get('/client')
    .set('Authorization', `Bearer ${token}`)
    expect(response.statusCode).toBe(200)
  })

   test('[DELETE] /client', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'boris',
        email: 'boriss@gmail.com',
        phone: '45335831',
        address: 'Rua dos alfinetes 124'
      }
    })

    const response = await request(app.getHttpServer())
    .delete(`/client/${client.id}`)
    .set('Authorization', `Bearer ${token}`)
    expect(response.statusCode).toBe(204)
  })

  test('[PUT] /client', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'boris',
        email: 'borisss@gmail.com',
        phone: '45335832',
        address: 'Rua dos alfinetes 124'
      }
    })

    const response = await request(app.getHttpServer())
    .put('/client')
    .set('Authorization', `Bearer ${token}`)
    .send({
      id: client.id,
      name: 'Mario',
      email: 'mario@nintendo.com',
      phone: '40021234',
      address: 'Rua da Nintendo, 01',
      status: 'INACTIVE'
    })

    expect(response.statusCode).toBe(200)
  })

  test('[DELETE] /client returns 409 when client has appointments', async () => {
    const service = await prisma.service.create({
      data: {
        name: 'Pintura',
        description: 'Pintura da boa'
      }
    })

    const employee = await prisma.employee.create({
      data: {
        name: 'pedro',
        email: 'pedro@gmail.com',
        function: 'Pintor',
        phone: '40028952',
        status: 'ACTIVE',
      }
    })

    const client = await prisma.client.create({
      data: {
        name: 'jao',
        email: 'jaodopc@gmail.com',
        phone: '45335837',
        address: 'Rua dos alfinetes 321'
      }
    })

    await prisma.appointment.create({
      data: {
        serviceDate: new Date(),
        status: 'CONFIRMED',
        description: 'Pintar 2 comodos',
        serviceId: service.id,
        employeeId: employee.id,
        clientId: client.id
      }
    })

    const deleteClient = await request(app.getHttpServer())
    .delete(`/client/${client.id}`)
    .set('Authorization', `Bearer ${token}`)

    const searchClient = await prisma.client.findUnique({
      where: {
        id: client.id
      }
    })

    expect(deleteClient.statusCode).toBe(409)
    expect(searchClient).toMatchObject({
      id: client.id
    })
  })

  test('[POST] /client repeat phone', async () => {
    const client = await prisma.client.create({
      data: {
        name: 'jao',
        email: 'jaopichau@gmail.com',
        phone: '45335834',
        address: 'Rua dos alfinetes 328'
      }
    })

    const clientWithDifferentPhone = await request(app.getHttpServer())
    .post('/client')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'jao',
        email: 'juninhopichau@gmail.com',
        phone: '45335834',
        address: 'Rua dos alfinetes 328'
    })

    const uniquePhone = await prisma.client.count({
      where: {
        phone: client.phone
      }
    })

    expect(clientWithDifferentPhone.statusCode).toBe(409)
    expect(uniquePhone).toBe(1)
  })

  test('[DELETE] /client not found', async () => {
    const client = await request(app.getHttpServer())
    .delete(`/client/${randomUUID()}`)
    .set('Authorization', `Bearer ${token}`)

    expect(client.statusCode).toBe(404)
  })
})

