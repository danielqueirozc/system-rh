import { AppModule } from "@/app.module"
import { PrismaService } from "@/database/prisma/prisma.service"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from 'supertest'
import { getAuthToken } from "../../../../test/utils/get-auth-token"

describe('Service (e2e)', () => {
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

    await prisma.service.create({
      data: { name: 'Encanamento', description: 'Reparos, instalação e manutenção hidráulica' },
    })
  })

  afterAll(async () => {
    await app.close()
  })

  test('[GET] /service', async () => {
    const response = await request(app.getHttpServer())
      .get('/service')
      .set('Authorization', `Bearer ${token}`)

    expect(response.statusCode).toBe(200)
    expect(response.body.services.length).toBeGreaterThan(0)
  })
})
