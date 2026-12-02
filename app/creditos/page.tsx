import sources from '../../docs/capas-fontes.json';
export default function Credits() {
  return <div className="page"><h1>Créditos das capas</h1><p>As obras deste catálogo são reais. Suas capas identificam edições de referência e são usadas nesta demonstração acadêmica, sem venda ou distribuição dos arquivos.</p><p>Imagens consultadas no Open Library. Os direitos das capas pertencem aos respectivos titulares; este projeto não representa as editoras.</p><ul>{sources.map(book=><li key={book.title}><a href={book.source} target="_blank" rel="noreferrer">{book.title} — fonte da capa</a></li>)}</ul></div>;
}
