# Site Equipagri Peças Agrícolas

Site institucional da **Equipagri Peças Agrícolas** (Porto Nacional – TO): peças e acessórios Jacto e Jan.

Site estático: HTML, CSS e JavaScript puros, sem etapa de build.

## Estrutura

```
index.html          página única (cabeçalho, hero, produtos, atendimento, loja, contato)
css/site.css        estilos; cores e medidas ficam em variáveis no topo (:root)
js/site.js          menu móvel, filtro de produtos, links de WhatsApp, horário "aberto agora"
assets/logos/       logos originais: Equipagri, JAN (SVG) e Jacto (PNG). Não editar nem recolorir.
assets/fotos/       fotos da loja e do pulverizador
assets/produtos/    artes dos produtos (p01.jpg … p14.jpg)
```

## Rodar localmente

Abra a pasta no VS Code e use a extensão **Live Server**, ou no terminal:

```powershell
python -m http.server 5173
```

Depois acesse http://localhost:5173

## Onde mudar o quê

- **Cores da marca:** `css/site.css`, bloco `:root` (`--blue`, `--orange`, `--graphite`).
- **Número do WhatsApp:** `js/site.js`, constante `WA_NUMBER`, e os links `tel:` em `index.html`.
- **Horário de funcionamento:** tabela `.hours` em `index.html`, a constante `HOURS` em `js/site.js` (em minutos) e o bloco `openingHoursSpecification` no topo do `index.html`.
- **Produtos:** cada produto é um `<li class="card">` em `index.html`. O atributo `data-brand` (`jacto`, `jan`, `acessorio`) controla o filtro e `data-item` é o nome que vai na mensagem do WhatsApp. Ao adicionar ou remover, atualize os números nos botões de filtro.
- **Depois de mudar o CSS ou o JS**, aumente o `?v=` no `index.html` para o navegador não usar a versão antiga em cache.
