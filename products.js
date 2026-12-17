/* ============================================================
   CONFIGURAÇÃO DA LOJA E PRODUTOS — edite apenas este arquivo
   ============================================================ */
const CONFIG = {
  nome: "RP Dog's & Burguer's",
  slogan: "Gigante no Tamanho, Absurdo no Sabor!",
  // WhatsApp (somente números, com 55 + DDD). Conferir com o número exibido no perfil do WhatsApp.
  whatsapp: "554197500790",
  endereco: "Rua Professor João Mazzarotto, 117, Capão Raso, Curitiba - PR, 81110-112",
  abre: 19, fecha: 23,                 // horário de funcionamento (19h às 23h)
  tempoEstimado: "40 a 60 min",        // EDITE: tempo estimado de entrega (valor demonstrativo)
  taxaEntrega: null,                   // EDITE: número (ex: 6) ou null = "a confirmar pelo WhatsApp"
  chavePix: ""                         // opcional
};

/* Categorias (ordem do menu) */
const CATEGORIES = [
  { id: "dogs",    nome: "Hot Dog",               icone: "🌭" },
  { id: "burgers", nome: "Hambúrguer Artesanal 150g", icone: "🍔" },
  { id: "bebidas", nome: "Bebidas",               icone: "🥤" }
];

/* Opções reutilizáveis.
   tipo: "unica" (escolha 1) | "multi" (várias, com max) · itens: { nome, preco } */
const ADICIONAIS = { id: "add", titulo: "Adicionais", tipo: "multi", max: 6, itens: [
  { nome: "Queijo mussarela", preco: 5 }, { nome: "Bacon", preco: 5 },
  { nome: "Salsicha", preco: 5 }, { nome: "Frango", preco: 5 } ] };

/* Produtos — cardápio do RP Dog's & Burguer's (conforme foto do cardápio).
   Sem foto: o card mostra só texto. Para usar foto: img: "img/arquivo.jpg". */
const PRODUCTS = [
  /* HOT DOG */
  { id: 1, cat: "dogs", nome: "Dog Prensado Simples", img: "", preco: 15, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 1 salsicha, tomate, batata palha, milho e molho do cheff." },
  { id: 2, cat: "dogs", nome: "Dog Prensado Duplo", img: "", preco: 17, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 2 salsichas, tomate, batata palha, milho e molho do cheff." },
  { id: 3, cat: "dogs", nome: "Dog Prensado Frango", img: "", preco: 22, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 1 salsicha, tomate, batata palha, milho, catupiry ou cheddar, frango e molho do cheff." },
  { id: 4, cat: "dogs", nome: "Dog Prensado Bacon", img: "", preco: 23, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 1 salsicha, tomate, batata palha, milho, catupiry ou cheddar, bacon e molho do cheff." },
  { id: 5, cat: "dogs", nome: "Dog Prensado Calabresa", img: "", preco: 22, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 1 salsicha, tomate, batata palha, milho, catupiry ou cheddar, calabresa e molho do cheff." },
  { id: 6, cat: "dogs", nome: "Dog Prensado Frango e Purê de Batata", img: "", preco: 25, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 1 salsicha, tomate, batata palha, milho, catupiry ou cheddar, bacon, frango e molho do cheff." },
  { id: 7, cat: "dogs", nome: "Dog Prensado Nachos", img: "", preco: 23, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão, 1 salsicha, carne moída, tomate, mussarela, cheddar, Doritos e molho do cheff." },
  { id: 8, cat: "dogs", nome: "Dog Especial RP", img: "", preco: 29, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "2 salsichas, calabresa, bacon, frango, tomate, milho, batata palha, cheddar ou catupiry e molho do cheff." },

  /* HAMBÚRGUER ARTESANAL 150G */
  { id: 9, cat: "burgers", nome: "Artesanal Burger Costela", img: "", preco: 26, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão de brioche, hambúrguer de costela, queijo, cheddar, tomate, alface e molho do chef." },
  { id: 10, cat: "burgers", nome: "Artesanal Burger Costela Bacon", img: "", preco: 29, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão de brioche, hambúrguer, queijo, cheddar, bacon, tomate, alface e molho do chef." },
  { id: 11, cat: "burgers", nome: "Artesanal Burger Costela RP", img: "", preco: 35, disponivel: true, opcoes: [ ADICIONAIS ],
    desc: "Pão de brioche, hambúrguer, queijo, cheddar, bacon, alface, tomate, cebola caramelizada, picles e molho do chef." },

  /* BEBIDAS */
  { id: 12, cat: "bebidas", nome: "Refrigerante em lata", img: "", preco: 7, disponivel: true, opcoes: [], tipoBebida: true, desc: "Escolha o tipo/sabor da bebida." },
  { id: 13, cat: "bebidas", nome: "Refrigerante 600 ml", img: "", preco: 9, disponivel: true, opcoes: [], tipoBebida: true, desc: "Escolha o tipo/sabor da bebida." },
  { id: 14, cat: "bebidas", nome: "Refrigerante 1L", img: "", preco: 12, disponivel: true, opcoes: [], tipoBebida: true, desc: "Escolha o tipo/sabor da bebida." },
  { id: 15, cat: "bebidas", nome: "Suco lata", img: "", preco: 9, disponivel: true, opcoes: [], tipoBebida: true, desc: "Escolha o tipo/sabor da bebida." },
  { id: 16, cat: "bebidas", nome: "Água mineral sem gás", img: "", preco: 3.5, disponivel: true, opcoes: [], desc: "" },
  { id: 17, cat: "bebidas", nome: "Água mineral com gás", img: "", preco: 4.5, disponivel: true, opcoes: [], desc: "" }
];
