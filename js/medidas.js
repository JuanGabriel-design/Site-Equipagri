/* MEDIÇÃO DE VISITAS (Google Analytics 4), padrão Vértice. Este arquivo é igual em todos os sites:
   altere em vertice-seo/modelo/ e aplique de novo.
   - Nada do Google é carregado antes de a pessoa aceitar.
   - Só mede no domínio oficial. Sem o número G-..., fica desligado e o aviso não aparece.
   - Conta cliques no WhatsApp sem guardar a mensagem escrita pela pessoa. */
(() => {
  const s = document.currentScript, ID = s.dataset.ga4 || "", CHAVE = "medicao", UM_ANO = 365 * 864e5;
  const ligado = /^G-[A-Z0-9]{6,}$/.test(ID) && location.hostname === s.dataset.dominio;
  if (!ligado) return;

  const TEXTOS = {
    pt: ["Podemos contar sua visita?", "Usamos o Google Analytics para saber quais páginas ajudam mais. Só ligamos se você aceitar.", "Aceitar", "Recusar", "Saiba mais"],
    en: ["Can we count your visit?", "We use Google Analytics to learn which pages help most. It only runs if you accept.", "Accept", "Decline", "Learn more"],
    es: ["¿Podemos contar tu visita?", "Usamos Google Analytics para saber qué páginas ayudan más. Solo se activa si aceptas.", "Aceptar", "Rechazar", "Más información"],
  };
  const idioma = () => TEXTOS[document.documentElement.lang.slice(0, 2)] || TEXTOS.pt;
  const ler = () => { try { const e = JSON.parse(localStorage.getItem(CHAVE)); return e && Date.now() - e.em < UM_ANO ? e.sim : null; } catch { return null; } };
  const guardar = (sim) => { try { localStorage.setItem(CHAVE, JSON.stringify({ sim, em: Date.now() })); } catch { /* navegação privada: vale só nesta página */ } };

  // Endereço sem o que foi digitado em buscas; mantém só a origem de campanhas.
  function endereco() {
    const u = new URL(location.href);
    for (const k of [...u.searchParams.keys()]) if (!/^utm_/.test(k)) u.searchParams.delete(k);
    u.hash = "";
    return u.href;
  }

  let medindo = false;
  function gtag() { dataLayer.push(arguments); }
  function comecar() {
    medindo = true;
    window["ga-disable-" + ID] = false;
    if (window.dataLayer) return;
    window.dataLayer = [];
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", ID, { page_location: endereco(), allow_google_signals: false, allow_ad_personalization_signals: false });
    const g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.append(g);
  }
  function parar() {
    medindo = false;
    window["ga-disable-" + ID] = true;
    const d = location.hostname.split(".");
    for (const c of document.cookie.split("; ")) {
      const nome = c.split("=")[0];
      if (!/^_ga(_|$)/.test(nome)) continue;
      for (let i = 0; i < d.length - 1; i++) document.cookie = `${nome}=; max-age=0; path=/; domain=.${d.slice(i).join(".")}`;
      document.cookie = `${nome}=; max-age=0; path=/`;
    }
  }

  /* ---------- Cliques no WhatsApp ---------- */
  function clique(e) {
    if (!medindo || (e.type === "auxclick" && e.button !== 1)) return;
    const a = e.target.closest?.('a[href*="//wa.me/"], a[href*="//api.whatsapp.com/"]');
    if (!a) return;
    const numero = (a.href.match(/(?:wa\.me\/|phone=)\+?(\d+)/) || [])[1] || "";
    const local = a.closest("header, nav") ? "topo" : a.closest("footer") ? "rodape" : a.closest("dialog") ? "detalhe" : a.closest("section[id]")?.id || "pagina";
    gtag("event", "clique_whatsapp", { local, numero_final: numero.slice(-4), pagina: location.pathname });
  }
  addEventListener("click", clique, true);
  addEventListener("auxclick", clique, true);

  /* ---------- Aviso ---------- */
  let aviso;
  function escrever() {
    const [titulo, texto, sim, nao, mais] = idioma(), q = (c) => aviso.querySelector(c);
    aviso.setAttribute("aria-label", titulo);
    q("strong").textContent = titulo;
    q("span").textContent = texto + " ";
    q("a").textContent = mais;
    q("[data-sim]").textContent = sim;
    q("[data-nao]").textContent = nao;
  }
  function perguntar(focar) {
    if (aviso) return;
    aviso = document.createElement("section");
    aviso.className = "aviso-medicao";
    aviso.innerHTML = '<p><strong></strong><span></span><a href="/privacidade"></a></p><div><button type="button" data-nao></button><button type="button" data-sim></button></div>';
    escrever();
    const mudouIdioma = new MutationObserver(escrever);
    mudouIdioma.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    const fechar = (sim) => { guardar(sim); sim ? comecar() : parar(); mudouIdioma.disconnect(); aviso.remove(); aviso = null; };
    aviso.querySelector("[data-sim]").onclick = () => fechar(true);
    aviso.querySelector("[data-nao]").onclick = () => fechar(false);
    const estilo = document.createElement("link");
    estilo.rel = "stylesheet";
    estilo.href = s.src.replace(/js\/medidas\.js.*/, "css/medidas.css");
    estilo.onload = estilo.onerror = () => { document.body.append(aviso); if (focar) aviso.querySelector("button").focus(); };
    document.head.append(estilo);
  }

  // Botão da página de privacidade para mudar de ideia
  for (const b of document.querySelectorAll("[data-mudar-medicao]")) { b.hidden = false; b.onclick = () => perguntar(true); }

  const escolha = ler();
  if (escolha === true) comecar();
  else if (escolha === null && !navigator.globalPrivacyControl) perguntar();
})();
