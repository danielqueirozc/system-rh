import { PrismaService } from "@/database/prisma/prisma.service"
import type { INestApplication } from "@nestjs/common"
import { hash } from "bcryptjs"
import { randomUUID } from "node:crypto"
import request from 'supertest'

interface GetAuthTokenProps {
  app: INestApplication
  prisma: PrismaService
  role: 'ADMIN' | 'EMPLOYEE'
}

export async function getAuthToken({ app, prisma, role }: GetAuthTokenProps): Promise<string> {
  const email = `pedrin${randomUUID()}@gmail.com`
  
  await prisma.user.create({
    data: {
      name: 'pedrin da burracha',
      email,
      password: await hash('1234567', 8),
      role
    }
  })

  const session = await request(app.getHttpServer()).post('/sessions').send({
    email,
    password: '1234567'
  })

  return session.body.access_token
}