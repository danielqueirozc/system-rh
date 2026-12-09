import { AppModule } from '@/app.module'
import { PrismaService } from '@/database/prisma/prisma.service'
import type { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { getAuthToken } from '../../../../test/utils/get-auth-token'

describe('Create Account (e2e)', () => {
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

  test('[POST] /accounts as ADMIN', async () => {
    const response = await request(app.getHttpServer())
      .post('/accounts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'John Snow',
        email: 'johnsnow000@gmail.com',
        password: '1234567',
        role: 'EMPLOYEE',
      })

    expect(response.statusCode).toBe(201)
    expect(response.body.user.password).toBeUndefined()

    const userOnDatabase = await prisma.user.findUnique({
      where: { email: 'johnsnow000@gmail.com' }
    })
    expect(userOnDatabase).toBeTruthy()
  })

  test('[POST] /accounts as EMPLOYEE is forbidden', async () => {
    const employeeToken = await getAuthToken({ app, prisma, role: 'EMPLOYEE' })

    const response = await request(app.getHttpServer())
      .post('/accounts')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        name: 'Someone Else',
        email: 'someoneelse@gmail.com',
        password: '1234567',
        role: 'EMPLOYEE',
      })

    expect(response.statusCode).toBe(403)
  })

  test('[POST] /accounts without a token is unauthorized', async () => {
    const response = await request(app.getHttpServer())
      .post('/accounts')
      .send({
        name: 'No Auth',
        email: 'noauth@gmail.com',
        password: '1234567',
        role: 'EMPLOYEE',
      })

    expect(response.statusCode).toBe(401)
  })
})
