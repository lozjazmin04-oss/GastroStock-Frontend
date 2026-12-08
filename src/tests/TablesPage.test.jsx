import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TablesPage from '../pages/TablesPage.jsx'
import { useApp } from '../context/AppContext.jsx'

vi.mock('../context/AppContext.jsx', () => ({ useApp: vi.fn() }))

describe('Módulo de mesas', () => {
  const setTables = vi.fn()
  const openTableOrder = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useApp.mockReturnValue({
      tables: [
        { id: 't1', name: 'Mesa 1', seats: 4, x: 20, y: 20, status: 'libre', zone: 'Frente' },
        { id: 't2', name: 'Mesa 2', seats: 2, x: 60, y: 30, status: 'ocupada', zone: 'Fondo' }
      ],
      setTables,
      currentUser: { role: 'dueño' }
    })
  })

  it('muestra las mesas y abre el pedido al seleccionar una mesa', () => {
    render(<TablesPage openTableOrder={openTableOrder} />)
    expect(screen.getByText('Mesas')).toBeInTheDocument()
    expect(screen.getByText(/2 mesas/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('Mesa 1'))
    expect(openTableOrder).toHaveBeenCalledWith(expect.objectContaining({ id: 't1', name: 'Mesa 1' }))
  })
})
