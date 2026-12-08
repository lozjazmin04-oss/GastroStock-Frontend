import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import InventoryPage from '../pages/InventoryPage.jsx'
import { useApp } from '../context/AppContext.jsx'

vi.mock('../context/AppContext.jsx', () => ({ useApp: vi.fn() }))

describe('Módulo de inventario', () => {
  beforeEach(() => {
    useApp.mockReturnValue({
      inventory: [
        { id: 'i1', name: 'Café', unit: 'g', stock: 1000, min: 200, group: 'Materia prima' }
      ],
      setInventory: vi.fn()
    })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('solicita datos a la API y muestra el estado de conexión', async () => {
    const apiData = [{ id: 1, name: 'Café en grano' }, { id: 2, name: 'Leche entera' }]
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => apiData })
    vi.stubGlobal('fetch', fetchMock)

    render(<InventoryPage />)
    expect(screen.getByText('Consultando API de inventario...')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('API conectada · 2 registros recibidos')).toBeInTheDocument()
    })
    expect(fetchMock).toHaveBeenCalledWith('/api/inventario')
    expect(screen.getByText('Café')).toBeInTheDocument()
  })

  it('permite ajustar una unidad y editar el nombre o la categoría del insumo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }))
    const setInventory = vi.fn()
    const initialInventory = [
      { id: 'i1', name: 'Café', unit: 'g', stock: 1000, min: 200, group: 'Materia prima' }
    ]
    useApp.mockReturnValue({ inventory: initialInventory, setInventory })

    render(<InventoryPage />)
    fireEvent.click(screen.getByRole('button', { name: 'Agregar uno a Café' }))
    const incrementUpdater = setInventory.mock.calls[0][0]
    expect(incrementUpdater(initialInventory)[0].stock).toBe(1001)

    fireEvent.click(screen.getByRole('button', { name: 'Editar Café' }))
    fireEvent.change(screen.getByLabelText('Nombre del insumo'), { target: { value: 'Café molido' } })
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'Panadería' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    const editUpdater = setInventory.mock.calls[1][0]
    const updated = editUpdater(initialInventory)[0]
    expect(updated.name).toBe('Café molido')
    expect(updated.group).toBe('Panadería')
    expect(updated.stock).toBe(1000)
  })

})
