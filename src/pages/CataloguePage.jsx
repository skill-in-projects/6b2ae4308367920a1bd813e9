import { useEffect, useState } from 'react'
import { api } from '../api.js'
import RestingScreen from '../RestingScreen.jsx'

export default function CataloguePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [resting, setResting] = useState(false)

  useEffect(() => {
    api('/catalogue')
      .then(setProducts)
      .catch((err) => {
        if (err.code === 'database_resting') setResting(true)
        else setError(err.message)
      })
      .finally(() => setLoading(false))
  }, [])

  if (resting) return <RestingScreen />

  return (
    <section>
      <h1>Catalogue</h1>
      <p className="lead">The shop&apos;s products with the prices and stock from the last committed files.</p>

      {error && <p className="notice error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && !error && products.length === 0 && (
        <p className="muted">The catalogue is empty. Commit green rows on the Upload page.</p>
      )}

      {products.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Last updated</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.sku}>
                <td>{product.sku}</td>
                <td>{product.name}</td>
                <td>{product.price.toFixed(2)}</td>
                <td>{product.stock}</td>
                <td>{new Date(product.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
