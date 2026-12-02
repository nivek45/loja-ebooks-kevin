'use client';
import { useParams } from 'next/navigation';
import { useResource, Waiting, money, BookCover } from '../../client';
export default function Detail() {
  const { id } = useParams();
  const { data: p, error } = useResource('products/' + id);
  const { data: c } = useResource('config');
  return (
    <div className="page">
      <a className="text-link" href="/catalogo">
        ← Voltar ao catálogo
      </a>
      {!p ? (
        <Waiting error={error} />
      ) : (
        <div className="split section">
          <BookCover p={p} />
          <div>
            <p className="eyebrow">EBOOK · PDF</p>
            <h1>{p.title}</h1>
            {p.author && <p className="muted">{p.author}</p>}
            <p style={{ whiteSpace: 'pre-wrap' }}>{p.description}</p>
            <h2>{money(p.price)}</h2>
            <p className="muted">
              {p.demo ? 'Preço ilustrativo. Pix previsto como melhoria futura.' : 'Pagamento por Pix previsto para uma etapa futura.'}
            </p>
            {c?.salesEnabled && !p.demo ? (
              <a className="button" href={'/checkout/' + p.id}>
                Comprar ebook ↗
              </a>
            ) : (
              <p className="message">Vendas ainda não disponíveis.</p>
            )}
            <p>
              {p.demo ? 'Este livro demonstra a navegação pelo catálogo. Não inclui arquivo para download.' : 'O acesso à biblioteca exige uma conta com email verificado.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
