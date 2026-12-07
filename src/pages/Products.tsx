import { useState } from 'react';
import { api } from '../api';
import { Badge, Card, ErrorNote, Field, Loading, Modal } from '../components/ui';
import { inr, toPaise } from '../format';
import { useApi } from '../hooks';

interface Product { id: number; name: string; unit: string; price_paise: number; category: 'milk' | 'dairy'; returnable: boolean; active: boolean }

export function Products() {
  const { data, error, loading, reload } = useApi<{ products: Product[] }>('/admin/products');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  async function toggle(p: Product) {
    await api('PATCH', `/admin/products/${p.id}`, { active: !p.active });
    reload();
  }

  return (
    <Card title="Catalogue" actions={<button className="btn primary" onClick={() => setEditing({ category: 'dairy', active: true })}>+ Add product</button>}>
      <ErrorNote message={error} />
      {loading ? <Loading /> : (
        <table>
          <thead><tr><th>Product</th><th>Unit</th><th className="num">Price</th><th>Type</th><th>Status</th><th /></tr></thead>
          <tbody>
            {data?.products.map((p) => (
              <tr key={p.id} className={p.active ? '' : 'dim'}>
                <td><b>{p.name}</b></td><td>{p.unit}</td><td className="num">{inr(p.price_paise)}</td>
                <td>{p.category}{p.returnable ? ' · glass bottle' : ''}</td>
                <td><Badge tone={p.active ? 'green' : 'grey'}>{p.active ? 'Active' : 'Inactive'}</Badge></td>
                <td className="actions"><button className="btn" onClick={() => setEditing(p)}>Edit</button> <button className="btn ghost" onClick={() => toggle(p)}>{p.active ? 'Deactivate' : 'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="muted small">Inactive products cannot be newly subscribed to or added, but existing subscriptions keep being delivered until the customer changes them.</p>
      {editing && <ProductForm product={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </Card>
  );
}

function ProductForm({ product, onClose, onSaved }: { product: Partial<Product>; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(product.name ?? '');
  const [unit, setUnit] = useState(product.unit ?? '');
  const [price, setPrice] = useState(product.price_paise !== undefined ? String(product.price_paise / 100) : '');
  const [category, setCategory] = useState(product.category ?? 'dairy');
  const [returnable, setReturnable] = useState(product.returnable ?? false);
  const [active, setActive] = useState(product.active ?? true);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    try {
      const body = { name, unit, price_paise: toPaise(price), category, returnable, active };
      if (product.id) await api('PATCH', `/admin/products/${product.id}`, body);
      else await api('POST', '/admin/products', body);
      onSaved();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <Modal title={product.id ? 'Edit product' : 'New product'} onClose={onClose}>
      <div className="form">
        <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Cow Milk" /></Field>
        <Field label="Unit"><input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="500 ml" /></Field>
        <Field label="Price (₹)"><input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="60" /></Field>
        <Field label="Category" hint="Offers can target milk or dairy products.">
          <select value={category} onChange={(e) => setCategory(e.target.value as 'milk' | 'dairy')}><option value="milk">Milk</option><option value="dairy">Other dairy</option></select>
        </Field>
        <label className="check"><input type="checkbox" checked={returnable} onChange={(e) => setReturnable(e.target.checked)} /> Comes in a returnable glass bottle</label>
        <label className="check"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active</label>
        <ErrorNote message={error} />
        <button className="btn primary" onClick={save}>Save</button>
      </div>
    </Modal>
  );
}
