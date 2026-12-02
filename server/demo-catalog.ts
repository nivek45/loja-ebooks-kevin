// Obras reais, usadas somente para simular o catálogo acadêmico.
const books = [
  ['Dom Casmurro', 'Machado de Assis', 'Bentinho revisita sua juventude e a relação com Capitu em um romance sobre memória, ciúme e incerteza.', 2490],
  ['Memórias Póstumas de Brás Cubas', 'Machado de Assis', 'Um narrador conta a própria vida depois da morte, com ironia e observações sobre a sociedade de seu tempo.', 2990],
  ['O Cortiço', 'Aluísio Azevedo', 'As histórias de moradores de um cortiço no Rio de Janeiro se cruzam neste clássico da literatura brasileira.', 1990],
  ['A Cidade e as Serras', 'Eça de Queirós', 'Entre a agitação de Paris e a vida no campo, Jacinto descobre novas formas de olhar para o cotidiano.', 2290],
  ['Os Lusíadas', 'Luís de Camões', 'Um poema épico que entrelaça a viagem de Vasco da Gama, a história portuguesa e personagens da mitologia.', 2790],
  ['Iracema', 'José de Alencar', 'Um romance de linguagem poética que apresenta a história de Iracema e Martim no cenário do Ceará.', 1890],
];
export const demoCatalog = books.map(([title, author, description, price], index) => ({
  id: `d0000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
  title: String(title), author: String(author),
  description: String(description) + '\n\nObra real usada para demonstrar o catálogo. Preço ilustrativo; não há venda nem arquivo para download. A capa identifica uma edição de referência.',
  price: Number(price), image: `/capas/livro-${index + 1}.jpg`, cover_id: null, demo: true,
}));
