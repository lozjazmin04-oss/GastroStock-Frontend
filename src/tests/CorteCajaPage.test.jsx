import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CorteCajaPage from '../pages/CorteCajaPage.jsx'
import { useApp } from '../context/AppContext.jsx'

vi.mock('../context/AppContext.jsx', () => ({ useApp: vi.fn() }))

describe('Módulo de corte de caja', () => {
  const closeCashRegister = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useApp.mockReturnValue({
      orders: [
        { id: 'o1', label: 'Mesa 1', status: 'pagado', total: 350, items: [{ name: 'Café', qty: 1 }] },
        { id: 'o2', label: 'Mostrador', status: 'pagado', total: 150, items: [{ name: 'Pan', qty: 1 }] }
      ],
      cashRegister: {
        open: true, openingAmount: 500, openedBy: 'Admin', openedAt: Date.now(),
        movements: [
          { id: 'm1', ticketId: 'o1', amount: 350, method: 'efectivo', at: Date.now() },
          { id: 'm2', ticketId: 'o2', amount: 150, method: 'tarjeta', at: Date.now() }
        ]
      },
      closeCashRegister,
      currentUser: { role: 'dueño' }
    })
  })

  it('muestra solo los cobros de la caja actual y calcula la diferencia de efectivo', () => {
    render(<CorteCajaPage />)
    expect(screen.getByText('Corte de caja')).toBeInTheDocument()
    expect(screen.getAllByText('$350.00').length).toBeGreaterThan(0)
    expect(screen.getAllByText('$150.00').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: /Realizar corte y cerrar caja/i }))
    const input = screen.getByLabelText('Efectivo contado en caja')
    fireEvent.change(input, { target: { value: '800' } })
    expect(screen.getByText('$-50.00')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Guardar corte y cerrar/i }))
    expect(closeCashRegister).toHaveBeenCalledWith(800)
  })
})
