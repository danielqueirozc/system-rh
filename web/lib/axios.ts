import type { AppointmentStatus, AuthenticateProps, ChangeStatusProps, CreateAccountProps, CreateAppointmentAdminProps, CreateAppointmentClientPayload, CreateBudgetProps, CreateClientProps, CreateEmployee, EditAppointmentProps, EditClientProps, EditEmployee } from "@/@types"
import { useAuthStore } from "@/context/auth-store"
import axios from "axios"

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 pega a rota e verifica se a rota é de login
    // config = configuração da requisição que falhou
    const isLoginRequest = error.config?.url === '/sessions'

    // se nao for de login desloga o user porque 401 que vem de sessions/login 
    // é senha errada e nao token expirado
    if (error.response?.status === 401 && !isLoginRequest) {
       useAuthStore.getState().logout()
       window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

export const authService = {
  create: async ({ name, email, password, role, employeeId }: CreateAccountProps) => {
    const response = await api.post('/accounts', { name, email, password, role, employeeId })
    return response.data
  },
  autheticate: async ({ email, password }: AuthenticateProps) => {
    console.log('indo')
    const response = await api.post('/sessions', { email, password })
    console.log(response.data)
    return response.data
  }
}

export const appointmentService = {
  get: async (status?: AppointmentStatus) => {
    const response = await api.get('/appointment', { params: { status } })
    return response.data
  },
  createClient: async (data: CreateAppointmentClientPayload) => {
    const response = await api.post('/appointment', data)
    return response.data
  },
  createAdmin: async (data: CreateAppointmentAdminProps) => {
    console.log('axios', data)
    
    const response = await api.post('/appointment/admin', data)
    return response.data
  },

  edit: async ({ id, status, date, description }: EditAppointmentProps) => {
    const response = await api.put('/appointment', { id, status, date, description })
    return response.data
  }
}

export const employeeService = {
  get: async () => {
    const response = await api.get('/employee')
    console.log(response.data)
    return response.data
  },
  create: async (data: CreateEmployee) => {
    const response = await api.post('/employee', data)
    return response.data
  },
  edit: async (data: EditEmployee) => {
    const response = await api.put('/employee', data)
    return response.data
  },
  delete: async (id: string) => {
    const response = await api.delete(`/employee/${id}`)
  }
}

export const clientService = {
  get: async () => {
    const response = await api.get('/client')
    return response.data
  },
  create: async (data: CreateClientProps) => {
    // console.log('estou no axios', data)
    const response = await api.post('/client', data)
    console.log('axios', response.data)
    return response.data
  },
  delete: async (id: string) => {
    const response = await api.delete(`/client/${id}`)
  },
  edit: async (data: EditClientProps) => {
    const response = await api.put('/client', data)
    return response.data
  }
}

export const budgetService = {
  get: async () => {
    const response = await api.get('/budget')
    return response.data
  },
  create: async (data: CreateBudgetProps) => {
    console.log('axios', data)
    const response = await api.post('/budget', data)
    return response.data
  },
  changeStatus: async ({ id, status }: ChangeStatusProps) => {
    const response = await api.patch('/budget', { id, status })
    return response.data
  }
}

export const serviceService = {
  get: async () => {
    const response = await api.get('/service')
    return response.data
  }
}

export const reportService = {
  get: async (year?: number) => {
    const response = await api.get('/report', { params: { year } })
    return response.data
  }
}