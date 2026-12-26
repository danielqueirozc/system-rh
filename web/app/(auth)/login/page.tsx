'use client'

import { Calendar, Wrench } from "lucide-react";
import Link from "next/link";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Fragment, useEffect, useState, type FormEvent } from "react";
import { useAuthStore } from "@/context/auth-store";
import axios from "axios";
import { useRouter } from 'next/navigation'

const emptyForm = { email: '', password: '' }

// conta de demonstração (portfólio): só aparece se as duas variáveis estiverem definidas
const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL
const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD

function DemoAccess({ onUse }: { onUse: () => void }) {
  if (!demoEmail || !demoPassword) return null

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-blue/20 bg-blue/5 p-4 text-sm">
      <strong className="text-black">Conta de demonstração</strong>
      <p className="text-gray-600">E-mail: <span className="font-medium text-black">{demoEmail}</span></p>
      <p className="text-gray-600">Senha: <span className="font-medium text-black">{demoPassword}</span></p>
      <button type="button" onClick={onUse} className="self-start font-medium text-blue">
        Preencher com a conta demo
      </button>
    </div>
  )
}

export default function Login() {
  const [windowWidth, setWindowWidth] = useState(0)
  const [form, setForm] = useState(emptyForm)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { authenticate, token, hasHydrated } = useAuthStore()

  const router = useRouter()

  useEffect(() => {
    function handleResize() {
      setWindowWidth(window.innerWidth)
    }

    handleResize()

    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (hasHydrated && token) {
      router.replace('/dashboard')
    }
  }, [hasHydrated, token, router])

  function handleChange(field: keyof typeof emptyForm, value: string) {
    setForm(prev => ({ ... prev, [field]: value }))
  }

  function fillDemoAccount() {
    setForm({ email: demoEmail ?? '', password: demoPassword ?? '' })
  }

  async function handleSubmit(event: FormEvent) {
    setErrorMessage(null)
    event.preventDefault()
    setIsSubmitting(true)

    try {
      await authenticate(form)
      router.push('/dashboard')
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setErrorMessage('E-mail ou senha incorretos')
        console.error(error.response?.data?.message)
      } else {
        setErrorMessage('Não foi possível entrar. Tente novamente.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // o servidor gratuito "dorme" sem uso; o primeiro login pode demorar
  const submittingNotice = isSubmitting && (
    <p className="text-sm text-gray-500 text-center">
      O primeiro acesso pode levar até 1 minuto enquanto o servidor inicia.
    </p>
  )

  if (!hasHydrated || token) {
    return null
  }

  return (
    <Fragment>
      {windowWidth >= 1024 ? (
        <div className="w-full h-full grid grid-cols-2">
          <div className="bg-blue text-gray-200 flex flex-col justify-center gap-8 px-40">
            <div className="flex gap-4">
              <div className="bg-white/10 p-5 rounded-lg">
                <Wrench size={30} />
              </div>

              <div className="flex flex-col justify-center gap-1.5">
                <strong className="text-2xl text-white">Sistema Ávila</strong>
                <p className="font-medium">Agendamentos e Orçamentos</p>
              </div>
            </div>

            <p>Gerencie seus serviços de manutenção e reparos de forma moderna, ágil e segura.</p>

            <div className="flex flex-col gap-3">
              <p>✓ Controle completo de clientes</p>
              <p>✓ Agendamentos automatizados</p>
              <p>✓ Gestão de funcionários</p>
              <p>✓ Relatórios de desempenho</p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-10 px-58 pt-40 pb-30">
            <header className="flex flex-col">
              <Link
                href='/'
                className="flex gap-2 fixed left-4 top-4 px-4 py-1.5 text-sm font-medium text-black border border-gray-200 rounded-lg bg-white shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
              >
                <Calendar size={16} />
                Área de agendamento
              </Link>
            </header>

            <div className="flex flex-col gap-2">
              <span className="text-black text-xl font-semibold">
                Bem-vindo de volta
              </span>
              <p className="text-gray-500">
                Entre com suas credenciais para acessar o sistema
              </p>
            </div>

            <DemoAccess onUse={fillDemoAccount} />

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-black font-medium text-sm">E-mail</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={e => handleChange('email', e.target.value)}
                    required
                    className="border-0 bg-gray-50 focus:border placeholder:text-gray-500 placeholder:text-sm transition-colors"
                    placeholder="seu@email.com"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-black font-medium text-sm">Senha</label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={e => handleChange('password', e.target.value)}
                    required
                    className="border-0 bg-gray-50 focus:border placeholder:text-gray-500 placeholder:text-sm transition-colors"
                    placeholder="******"
                  />
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Lembrar-me</span>
                <Link
                  className="text-blue"
                  href='/'>
                  Esqueceu a senha?
                </Link>
              </div>

              {errorMessage && (
                <p className="text-sm text-red-500">{errorMessage}</p>
              )}

              <Button type="submit" disabled={isSubmitting} className="bg-blue py-4.5 w-full">
                {isSubmitting ? 'Entrando...' : 'Entrar'}
              </Button>

              {submittingNotice}

              <div className="flex justify-center gap-2">
                <p className="text-gray-600 text-sm">Não tem uma conta?</p>
                <Link
                  className="text-blue text-sm"
                  href='/'>
                  Entre em contato
                </Link>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-10 px-8 md:px-32 pt-40 pb-30 md:text-base">
        <header className="flex flex-col">
          <div className="flex flex-col items-center gap-6">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue text-white">
              <Wrench size={22} />
            </div>

            <div className="flex flex-col gap-1 text-center">
              <h1 className="text-black">Sistema Ávila</h1>
              <h2 className="text-gray-500">Agendamentos e Orçamentos</h2>
            </div>
          </div>

          <Link
            href='/'
            className="flex gap-2 fixed left-4 top-4 px-4 py-1.5 text-sm font-medium text-black border border-gray-200 rounded-lg bg-white shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
          >
            <Calendar size={16} />
            Área de agendamento
          </Link>
        </header>

        <div className="flex flex-col gap-2">
          <span className="text-black font-semibold">
            Bem-vindo de volta
          </span>
          <p className="text-gray-500">
            Entre com suas credenciais para acessar o sistema
          </p>
        </div>

        <DemoAccess onUse={fillDemoAccount} />

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-black font-medium text-sm">E-mail</label>
              <Input
                type="email"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
                required
                className="border-0 bg-gray-50 focus:border placeholder:text-gray-500 placeholder:text-sm transition-colors"
                placeholder="seu@email.com"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-black font-medium text-sm">Senha</label>
              <Input
                type="password"
                value={form.password}
                onChange={e => handleChange('password', e.target.value)}
                required
                className="border-0 bg-gray-50 focus:border placeholder:text-gray-500 placeholder:text-sm transition-colors"
                placeholder="******"
              />
            </div>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Lembrar-me</span>
            <Link
              className="text-blue"
              href='/'>
              Esqueceu a senha?
            </Link>
          </div>

          {errorMessage && (
            <p className="text-sm text-red-500">{errorMessage}</p>
          )}

          <Button type="submit" disabled={isSubmitting} className="bg-blue py-4.5">
            {isSubmitting ? 'Entrando...' : 'Entrar'}
          </Button>

          {submittingNotice}

          <div className="flex justify-center gap-2">
            <p className="text-gray-500 text-sm">Não tem uma conta?</p>
            <Link
              className="text-blue text-sm"
              href='/'>
              Entre em contato
            </Link>
          </div>
        </form>
        </div>
      )}
    </Fragment>
  )
}
