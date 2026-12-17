import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  Calculator,
  Check,
  ChevronRight,
  CircleDot,
  Clipboard,
  Copy,
  Download,
  Gauge,
  History,
  Info,
  Layers3,
  Ruler,
  ShieldCheck,
  Sparkles,
  Trash2,
  TriangleAlert,
  Weight,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

type MaterialKey = "steel" | "stainless" | "aluminum" | "copper" | "brass" | "titanium" | "castIron";
type ShapeKey = "round" | "square" | "rectangular" | "sheet" | "tube" | "rectTube" | "angle";

type Material = {
  label: string;
  short: string;
  density: number;
  tone: string;
  note: string;
};

type FormState = {
  material: MaterialKey;
  shape: ShapeKey;
  d: string;
  inner: string;
  a: string;
  b: string;
  thickness: string;
  length: string;
  quantity: string;
};

type Calculation = {
  id: number;
  timestamp: string;
  material: string;
  shape: string;
  total: number;
  unit: string;
  summary: string;
};

const materials: Record<MaterialKey, Material> = {
  steel: { label: "Aço carbono", short: "AÇO", density: 7.85, tone: "#dc3d3d", note: "Referência mais usada no chão de fábrica" },
  stainless: { label: "Aço inox", short: "INOX", density: 7.90, tone: "#8c98a5", note: "≈ aço + 0,6 %" },
  aluminum: { label: "Alumínio", short: "AL", density: 2.70, tone: "#72909b", note: "≈ aço × 0,344" },
  copper: { label: "Cobre", short: "CU", density: 8.96, tone: "#c8643c", note: "≈ aço × 1,14" },
  brass: { label: "Latão", short: "LATÃO", density: 8.50, tone: "#c58a2a", note: "≈ aço × 1,08" },
  titanium: { label: "Titânio", short: "TI", density: 4.51, tone: "#9aa6c4", note: "≈ aço × 0,575" },
  castIron: { label: "Ferro fundido", short: "F°F", density: 7.20, tone: "#68707a", note: "≈ aço × 0,917" },
};

const shapes: Record<ShapeKey, { label: string; helper: string; icon: string }> = {
  round: { label: "Redondo maciço", helper: "barra, tarugo ou eixo", icon: "round" },
  square: { label: "Quadrado maciço", helper: "barra quadrada", icon: "square" },
  rectangular: { label: "Barra chata", helper: "retangular ou bloco", icon: "rectangular" },
  sheet: { label: "Chapa", helper: "placa com espessura", icon: "sheet" },
  tube: { label: "Tubo redondo", helper: "Ø externo e parede", icon: "tube" },
  rectTube: { label: "Tubo retangular", helper: "metalon / quadrado", icon: "rectTube" },
  angle: { label: "Cantoneira", helper: "abas a e b", icon: "angle" },
};

const initialForm: FormState = {
  material: "steel",
  shape: "round",
  d: "100",
  inner: "60",
  a: "50",
  b: "30",
  thickness: "5",
  length: "1000",
  quantity: "1",
};

const formatNumber = (value: number, digits = 2) =>
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: digits }).format(Number.isFinite(value) ? value : 0);

const parseValue = (value: string) => Number.parseFloat(value.replace(",", ".")) || 0;

function ShapeSketch({ shape, material }: { shape: ShapeKey; material: Material }) {
  const accent = material.tone;
  if (shape === "round") {
    return (
      <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de tarugo redondo">
        <defs><linearGradient id="roundMetal" x1="0" x2="1"><stop stopColor="#f5f5f1" /><stop offset=".45" stopColor="#bfc7c9" /><stop offset="1" stopColor="#747d82" /></linearGradient></defs>
        <ellipse cx="91" cy="95" rx="48" ry="61" fill="#b5bec2" stroke="#263139" strokeWidth="3" />
        <path d="M91 34 L252 52 Q270 56 270 75 L270 115 Q270 134 252 138 L91 156 Z" fill="url(#roundMetal)" stroke="#263139" strokeWidth="3" />
        <ellipse cx="91" cy="95" rx="48" ry="61" fill="url(#roundMetal)" stroke="#263139" strokeWidth="3" />
        <line x1="91" y1="28" x2="91" y2="162" stroke={accent} strokeWidth="2" strokeDasharray="7 6" />
        <line x1="47" y1="95" x2="137" y2="95" stroke={accent} strokeWidth="2" strokeDasharray="7 6" />
        <line x1="45" y1="176" x2="272" y2="176" stroke="#263139" strokeWidth="2" /><path d="M45 176 l10 -5 v10z M272 176 l-10 -5 v10z" fill="#263139" />
        <text x="145" y="185" className="svg-label">comprimento</text><text x="15" y="99" className="svg-label" transform="rotate(-90 15 99)">Ø diâmetro</text>
      </svg>
    );
  }
  if (shape === "square") {
    return (
      <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de barra quadrada">
        <path d="M58 55 L220 55 L267 78 L104 78 Z" fill="#e7e9e6" stroke="#263139" strokeWidth="3" /><path d="M58 55 L58 130 L104 154 L104 78 Z" fill="#aeb8ba" stroke="#263139" strokeWidth="3" /><path d="M104 78 L267 78 L267 132 L104 154 Z" fill="#cbd1d0" stroke="#263139" strokeWidth="3" />
        <line x1="73" y1="55" x2="73" y2="137" stroke={accent} strokeWidth="2" strokeDasharray="7 6" /><line x1="50" y1="145" x2="274" y2="145" stroke="#263139" strokeWidth="2" /><path d="M50 145 l10 -5 v10z M274 145 l-10 -5 v10z" fill="#263139" /><text x="141" y="162" className="svg-label">comprimento</text><text x="20" y="100" className="svg-label" transform="rotate(-90 20 100)">lado</text>
      </svg>
    );
  }
  if (shape === "rectangular") {
    return (
      <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de barra retangular">
        <path d="M55 63 L232 63 L270 81 L92 81 Z" fill="#eef0ed" stroke="#263139" strokeWidth="3" /><path d="M55 63 L55 116 L92 137 L92 81 Z" fill="#aab5b8" stroke="#263139" strokeWidth="3" /><path d="M92 81 L270 81 L270 120 L92 137 Z" fill="#cbd2d0" stroke="#263139" strokeWidth="3" />
        <line x1="55" y1="151" x2="272" y2="151" stroke="#263139" strokeWidth="2" /><path d="M55 151 l10 -5 v10z M272 151 l-10 -5 v10z" fill="#263139" /><text x="143" y="168" className="svg-label">comprimento</text><text x="103" y="74" className="svg-label">A</text><text x="45" y="95" className="svg-label">B</text>
      </svg>
    );
  }
  if (shape === "sheet") {
    return (
      <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de chapa">
        <path d="M55 64 L255 64 L271 73 L71 73 Z" fill="#f7f7f4" stroke="#263139" strokeWidth="3" /><path d="M55 64 L55 125 L71 134 L71 73 Z" fill="#aab4b7" stroke="#263139" strokeWidth="3" /><path d="M71 73 L271 73 L271 124 L71 134 Z" fill="#d8dcda" stroke="#263139" strokeWidth="3" />
        <line x1="71" y1="151" x2="271" y2="151" stroke="#263139" strokeWidth="2" /><path d="M71 151 l10 -5 v10z M271 151 l-10 -5 v10z" fill="#263139" /><text x="139" y="168" className="svg-label">comprimento</text><text x="150" y="62" className="svg-label">largura</text><text x="28" y="102" className="svg-label" transform="rotate(-90 28 102)">esp.</text>
      </svg>
    );
  }
  if (shape === "rectTube") {
    return (
      <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de tubo retangular">
        <path d="M60 60 L222 60 L262 80 L100 80 Z" fill="#eef0ed" stroke="#263139" strokeWidth="3" /><path d="M100 80 L262 80 L262 140 L100 140 Z" fill="#cbd2d0" stroke="#263139" strokeWidth="3" />
        <path d="M60 60 L100 80 L100 140 L60 120 Z" fill="#aab5b8" stroke="#263139" strokeWidth="3" /><path d="M68 70 L92 82 L92 128 L68 116 Z" fill="#f7f7f4" stroke="#263139" strokeWidth="2.5" />
        <line x1="60" y1="158" x2="262" y2="158" stroke="#263139" strokeWidth="2" /><path d="M60 158 l10 -5 v10z M262 158 l-10 -5 v10z" fill="#263139" /><text x="140" y="175" className="svg-label">comprimento</text>
        <text x="32" y="98" className="svg-label">b</text><text x="68" y="58" className="svg-label">a</text><text x="104" y="108" className="svg-label" fill={accent}>t</text>
      </svg>
    );
  }
  if (shape === "angle") {
    return (
      <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de cantoneira">
        <path d="M70 40 L88 40 L88 122 L150 122 L150 140 L70 140 Z" fill="#aab5b8" stroke="#263139" strokeWidth="3" />
        <path d="M70 40 L88 40 L250 58 L232 58 Z" fill="#eef0ed" stroke="#263139" strokeWidth="3" /><path d="M88 40 L250 58 L250 140 L150 140 L150 122 L88 122 Z" fill="#cbd2d0" stroke="#263139" strokeWidth="3" opacity=".9" />
        <path d="M150 122 L250 140" stroke="#263139" strokeWidth="2" /><text x="48" y="95" className="svg-label">a</text><text x="106" y="158" className="svg-label">b</text><text x="92" y="58" className="svg-label" fill={accent}>t</text>
        <line x1="150" y1="170" x2="250" y2="170" stroke="#263139" strokeWidth="2" /><text x="165" y="185" className="svg-label">comprimento</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 190" className="shape-sketch" role="img" aria-label="Desenho de tubo redondo">
      <defs><linearGradient id="tubeMetal" x1="0" x2="1"><stop stopColor="#f2f3ee" /><stop offset=".5" stopColor="#b7c0c0" /><stop offset="1" stopColor="#727d82" /></linearGradient></defs>
      <ellipse cx="83" cy="93" rx="48" ry="58" fill="url(#tubeMetal)" stroke="#263139" strokeWidth="3" /><ellipse cx="83" cy="93" rx="23" ry="29" fill="#fafaf7" stroke="#263139" strokeWidth="3" /><path d="M83 35 L257 54 Q270 56 270 72 L270 114 Q270 130 257 133 L83 151 Z" fill="url(#tubeMetal)" stroke="#263139" strokeWidth="3" /><path d="M83 35 L257 54 Q270 56 270 72 L270 114 Q270 130 257 133 L83 151" fill="none" stroke="#263139" strokeWidth="3" /><line x1="40" y1="174" x2="274" y2="174" stroke="#263139" strokeWidth="2" /><path d="M40 174 l10 -5 v10z M274 174 l-10 -5 v10z" fill="#263139" /><text x="143" y="186" className="svg-label">comprimento</text><text x="10" y="98" className="svg-label" transform="rotate(-90 10 98)">Ø externo / interno</text>
    </svg>
  );
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
}

function installGuide(): { title: string; steps: string[]; copyLink: boolean } {
  const ua = navigator.userAgent;
  // iPad recente se apresenta como Mac, mas tem tela de toque
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|Threads|Barcelona|TikTok|musical_ly/i.test(ua);
  if (inApp) return {
    title: "Primeiro, saia do Instagram",
    steps: [
      "Toque nos três pontinhos (•••) no canto de cima da tela.",
      ios ? "Escolha “Abrir no navegador externo” (abre no Safari)." : "Escolha “Abrir no navegador externo” (abre no Chrome).",
      "Lá, toque em “Instalar app” de novo.",
    ],
    copyLink: true,
  };
  if (ios) return {
    title: "Instalar no iPhone ou iPad",
    steps: [
      "Toque em Compartilhar (quadrado com seta para cima). Se não aparecer, toque antes nos três pontinhos (•••).",
      "Role a lista e toque em “Adicionar à Tela de Início”.",
      "Toque em “Adicionar”. O PesoCerto vai aparecer junto dos seus apps.",
    ],
    copyLink: false,
  };
  if (/Android/i.test(ua)) return {
    title: "Instalar no Android",
    steps: [
      "Abra o menu do navegador (três pontinhos ou três risquinhos).",
      "Toque em “Instalar app” ou “Adicionar à tela inicial”.",
      "Confirme. O PesoCerto vai aparecer junto dos seus apps.",
    ],
    copyLink: false,
  };
  return {
    title: "Instalar no computador",
    steps: [
      "No Chrome ou no Edge, clique no ícone de instalar no fim da barra de endereço.",
      "Se não aparecer, abra o menu do navegador e procure “Instalar”.",
      "No Mac com Safari: menu Arquivo, “Adicionar ao Dock”.",
    ],
    copyLink: false,
  };
}

function InstallHelp({ onClose }: { onClose: () => void }) {
  const guide = installGuide();
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.origin); toast.success("Link copiado"); }
    catch { toast.info(`Digite no navegador: ${window.location.host}`); }
  };
  return (
    <div className="install-overlay" onClick={onClose}>
      <div className="install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(event) => event.stopPropagation()}>
        <h2 id="install-title">{guide.title}</h2>
        <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        {guide.copyLink && <button className="secondary-button" onClick={copyLink}><Copy size={16} /> Copiar link</button>}
        <button className="primary-button" onClick={onClose} autoFocus>Entendi</button>
      </div>
    </div>
  );
}

function App() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [installHelp, setInstallHelp] = useState(false);
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const saved = localStorage.getItem("peso-certo-history");
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch { /* ignore malformed local history */ }
    }
    const handleInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event); };
    window.addEventListener("beforeinstallprompt", handleInstall);
    const handleInstalled = () => { setInstalled(true); setInstallHelp(false); };
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const material = materials[form.material];
  const shape = shapes[form.shape];
  const values = useMemo(() => ({
    d: parseValue(form.d), inner: parseValue(form.inner), a: parseValue(form.a), b: parseValue(form.b), thickness: parseValue(form.thickness), length: parseValue(form.length), quantity: Math.max(1, Math.floor(parseValue(form.quantity))),
  }), [form]);

  const result = useMemo(() => {
    const { d, inner, a, b, thickness, length, quantity } = values;
    let unitWeight = 0;
    let total = 0;
    let unitLabel = "kg/m";
    let formula = "Preencha as dimensões para calcular";
    let dimensions = "";
    if (form.shape === "round") {
      unitWeight = (Math.PI * d * d * material.density) / 4000;
      total = unitWeight * (length / 1000) * quantity;
      formula = `Ø${formatNumber(d)} × Ø${formatNumber(d)} × ${formatNumber((Math.PI * material.density) / 4000, 5)} = ${formatNumber(unitWeight)} kg/m`;
      dimensions = `Ø ${formatNumber(d)} mm × ${formatNumber(length)} mm`;
    } else if (form.shape === "square") {
      unitWeight = (a * a * material.density) / 1000;
      total = unitWeight * (length / 1000) * quantity;
      formula = `${formatNumber(a)} × ${formatNumber(a)} × ${formatNumber(material.density / 1000, 5)} = ${formatNumber(unitWeight)} kg/m`;
      dimensions = `${formatNumber(a)} × ${formatNumber(a)} mm × ${formatNumber(length)} mm`;
    } else if (form.shape === "rectangular") {
      unitWeight = (a * b * material.density) / 1000;
      total = unitWeight * (length / 1000) * quantity;
      formula = `${formatNumber(a)} × ${formatNumber(b)} × ${formatNumber(material.density / 1000, 5)} = ${formatNumber(unitWeight)} kg/m`;
      dimensions = `${formatNumber(a)} × ${formatNumber(b)} mm × ${formatNumber(length)} mm`;
    } else if (form.shape === "sheet") {
      unitWeight = thickness * material.density;
      total = unitWeight * (a / 1000) * (length / 1000) * quantity;
      unitLabel = "kg/m²";
      formula = `${formatNumber(thickness)} × ${formatNumber(material.density)} = ${formatNumber(unitWeight)} kg/m²`;
      dimensions = `${formatNumber(thickness)} mm × ${formatNumber(a)} mm × ${formatNumber(length)} mm`;
    } else if (form.shape === "tube") {
      const t = thickness;
      unitWeight = (Math.PI * t * (d - t) * material.density) / 1000;
      total = unitWeight * (length / 1000) * quantity;
      formula = `${formatNumber((Math.PI * material.density) / 1000, 5)} × ${formatNumber(t)} × (${formatNumber(d)} − ${formatNumber(t)}) = ${formatNumber(unitWeight)} kg/m`;
      dimensions = `Ø ${formatNumber(d)} × ${formatNumber(t)} mm × ${formatNumber(length)} mm`;
    } else if (form.shape === "rectTube") {
      const t = thickness;
      unitWeight = (2 * t * (a + b - 2 * t) * material.density) / 1000;
      total = unitWeight * (length / 1000) * quantity;
      formula = `${formatNumber((2 * material.density) / 1000, 5)} × ${formatNumber(t)} × (${formatNumber(a)} + ${formatNumber(b)} − 2×${formatNumber(t)}) = ${formatNumber(unitWeight)} kg/m`;
      dimensions = `${formatNumber(a)} × ${formatNumber(b)} × ${formatNumber(t)} mm × ${formatNumber(length)} mm`;
    } else {
      const t = thickness;
      unitWeight = (t * (a + b - t) * material.density) / 1000;
      total = unitWeight * (length / 1000) * quantity;
      formula = `${formatNumber(material.density / 1000, 5)} × ${formatNumber(t)} × (${formatNumber(a)} + ${formatNumber(b)} − ${formatNumber(t)}) = ${formatNumber(unitWeight)} kg/m`;
      dimensions = `L ${formatNumber(a)} × ${formatNumber(b)} × ${formatNumber(t)} mm × ${formatNumber(length)} mm`;
    }
    return { unitWeight, total, unitLabel, formula, dimensions, tonnes: total / 1000, area: form.shape === "sheet" ? (a / 1000) * (length / 1000) * quantity : null };
  }, [form.shape, material, values]);

  const update = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const valid = result.total > 0 && Number.isFinite(result.total);

  const saveCalculation = () => {
    if (!valid) { toast.error("Preencha as dimensões antes de salvar."); return; }
    const item: Calculation = { id: Date.now(), timestamp: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }), material: material.label, shape: shape.label, total: result.total, unit: result.unitLabel, summary: result.dimensions };
    const next = [item, ...history].slice(0, 6);
    setHistory(next); localStorage.setItem("peso-certo-history", JSON.stringify(next));
    toast.success("Cálculo salvo no histórico");
  };

  const copyResult = async () => {
    const text = `PESOCERTO — ${material.label}\nFormato: ${shape.label}\nDimensões: ${result.dimensions}\nPeso unitário: ${formatNumber(result.unitWeight)} ${result.unitLabel}\nPeso total: ${formatNumber(result.total)} kg (${formatNumber(result.tonnes, 3)} t)`;
    await navigator.clipboard?.writeText(text);
    setCopied(true); setTimeout(() => setCopied(false), 1800); toast.success("Resumo copiado");
  };

  const install = async () => {
    if (!installPrompt) { setInstallHelp(true); return; }
    installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null);
  };

  const reset = () => { setForm(initialForm); toast("Valores de exemplo restaurados"); };
  const clearHistory = () => { setHistory([]); localStorage.removeItem("peso-certo-history"); toast("Histórico limpo"); };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup"><div className="brand-mark"><Weight size={19} strokeWidth={2.6} /></div><div><div className="brand-name">Peso<span>Certo</span></div><div className="brand-caption">usinagem · cálculo rápido</div></div></div>
        <div className="top-actions"><div className="live-pill"><span className="live-dot" /> funciona offline</div>{!installed && <button className="install-btn" onClick={install}><Download size={16} /> Instalar app</button>}</div>
      </header>
      {installHelp && <InstallHelp onClose={() => setInstallHelp(false)} />}

      <main className="main-wrap">
        <section className="hero-strip">
          <div className="hero-copy"><div className="eyebrow"><Sparkles size={14} /> ferramenta de bancada digital</div><h1>Saiba o peso da peça<br /><em>antes de levantar.</em></h1><p>Escolha o material e o formato. Depois informe todas as medidas em <strong>milímetros (mm)</strong>. O PesoCerto converte o comprimento para metro sozinho e mostra a conta de kg/m, peso total e toneladas.</p><div className="hero-micro"><span><ShieldCheck size={15} /> estimativa prática</span><span><Gauge size={15} /> densidades de oficina</span><span><Wrench size={15} /> feito para a bancada</span></div></div>
          <div className="hero-meter"><div className="meter-ring"><span>kg</span><strong>{formatNumber(result.total)}</strong><small>peso total</small></div><div className="meter-side"><span className="meter-label">MATERIAL ATIVO</span><strong style={{ color: material.tone }}>{material.short}</strong><span>{formatNumber(material.density, 2)} kg/dm³</span></div></div>
        </section>

        <div className="workspace-grid">
          <section className="calculator-card card-surface">
            <div className="card-heading"><div><div className="section-kicker">01 / configuração</div><h2>Monte a sua peça</h2></div><button className="ghost-button" onClick={reset}><ArrowDownToLine size={15} /> exemplo</button></div>
            <div className="field-block"><label className="field-label"><span>Material</span><span className="field-hint">densidade usada no cálculo</span></label><div className="material-grid">{Object.entries(materials).map(([key, item]) => <button key={key} className={`material-chip ${form.material === key ? "selected" : ""}`} onClick={() => update("material", key)}><span className="material-swatch" style={{ background: item.tone }} /><span><strong>{item.label}</strong><small>{formatNumber(item.density, 2)} kg/dm³</small></span>{form.material === key && <Check size={16} />}</button>)}</div></div>
            <div className="field-block"><label className="field-label"><span>Formato da peça</span><span className="field-hint">a geometria muda a fórmula</span></label><div className="shape-grid">{Object.entries(shapes).map(([key, item]) => <button key={key} className={`shape-chip ${form.shape === key ? "selected" : ""}`} onClick={() => update("shape", key)}><span className={`shape-icon shape-${item.icon}`} /><span><strong>{item.label}</strong><small>{item.helper}</small></span><ChevronRight size={15} /></button>)}</div></div>
            <div className="dimensions-head"><div className="field-label"><span>Dimensões</span><span className="field-hint">informe tudo em milímetros</span></div><span className="unit-badge">tudo em mm</span></div>
            <div className="inputs-grid">
              {(form.shape === "round" || form.shape === "tube") && <Input label="Diâmetro externo" suffix="mm" value={form.d} onChange={(v) => update("d", v)} />}
              {form.shape === "tube" && <Input label="Parede" suffix="mm" value={form.thickness} onChange={(v) => update("thickness", v)} />}
              {(form.shape === "rectTube" || form.shape === "angle") && <><Input label={form.shape === "angle" ? "Aba A" : "Lado A"} suffix="mm" value={form.a} onChange={(v) => update("a", v)} /><Input label={form.shape === "angle" ? "Aba B" : "Lado B"} suffix="mm" value={form.b} onChange={(v) => update("b", v)} /><Input label={form.shape === "angle" ? "Espessura" : "Parede"} suffix="mm" value={form.thickness} onChange={(v) => update("thickness", v)} /></>}
              {form.shape === "square" && <Input label="Lado" suffix="mm" value={form.a} onChange={(v) => update("a", v)} />}
              {form.shape === "rectangular" && <><Input label="Lado A" suffix="mm" value={form.a} onChange={(v) => update("a", v)} /><Input label="Lado B" suffix="mm" value={form.b} onChange={(v) => update("b", v)} /></>}
              {form.shape === "sheet" && <><Input label="Espessura" suffix="mm" value={form.thickness} onChange={(v) => update("thickness", v)} /><Input label="Largura" suffix="mm" value={form.a} onChange={(v) => update("a", v)} /></>}
              <Input label="Comprimento" suffix="mm" value={form.length} onChange={(v) => update("length", v)} />
              <Input label="Quantidade" suffix="peças" value={form.quantity} onChange={(v) => update("quantity", v)} />
            </div>
            <div className="inline-note"><Info size={15} /><span><strong>Como preencher:</strong> use mm em todos os campos. Exemplo: 1 metro de comprimento = <strong>1.000 mm</strong>. O app faz a conversão para você.</span></div>
            {form.shape === "tube" && values.thickness * 2 >= values.d && <div className="inline-alert"><TriangleAlert size={15} /> A parede precisa ser menor que a metade do diâmetro.</div>}
            {form.shape === "rectTube" && values.thickness * 2 >= Math.min(values.a, values.b) && <div className="inline-alert"><TriangleAlert size={15} /> A parede precisa ser menor que a metade do lado.</div>}
            {form.shape === "angle" && values.thickness >= Math.min(values.a, values.b) && <div className="inline-alert"><TriangleAlert size={15} /> A espessura precisa ser menor que as abas.</div>}
            <div className="action-row"><button className="primary-button" onClick={saveCalculation}><Calculator size={18} /> Calcular e salvar <span>⌘ Enter</span></button><button className="secondary-button" onClick={copyResult}>{copied ? <Check size={17} /> : <Copy size={17} />} {copied ? "Copiado" : "Copiar resumo"}</button></div>
          </section>

          <aside className="result-column">
            <section className="result-card"><div className="result-top"><div><div className="section-kicker light">02 / resultado</div><h2>Leitura da peça</h2></div><div className="result-status"><span /> calculado agora</div></div><div className="sketch-wrap"><ShapeSketch shape={form.shape} material={material} /><div className="sketch-tag" style={{ borderColor: `${material.tone}55`, color: material.tone }}><CircleDot size={14} /> {shape.label}</div></div><div className="weight-readout"><span>peso total</span><strong>{formatNumber(result.total)} <small>kg</small></strong><div className="tonnes-line"><span className="tonnes-marker" /> {formatNumber(result.tonnes, 3)} toneladas <span className="muted-separator">·</span> {values.quantity} {values.quantity === 1 ? "peça" : "peças"}</div></div><div className="result-details"><div><span>peso unitário</span><strong>{formatNumber(result.unitWeight)} <small>{result.unitLabel}</small></strong></div><div><span>dimensões</span><strong>{result.dimensions}</strong></div><div><span>densidade</span><strong>{formatNumber(material.density, 2)} kg/dm³</strong></div></div></section>
            <section className="formula-card card-surface"><div className="formula-title"><Layers3 size={17} /> fórmula aplicada <span>auto</span></div><code>{result.formula}</code><p>{form.shape === "sheet" ? "Espessura × densidade = kg/m²; depois convertemos largura e comprimento de mm para metros e calculamos a área." : "A fórmula encontra o peso por metro; depois o app divide o comprimento em mm por 1.000 e multiplica pelo kg/m."}</p></section>
            <section className="safety-card"><div className="safety-icon"><ShieldCheck size={19} /></div><div><strong>Conferência de içamento</strong><p>Este é um cálculo estimado. Antes de movimentar, confira a capacidade da cinta, do gancho, da ponte rolante e o estado dos acessórios.</p></div></section>
          </aside>
        </div>

        <section className="lower-grid"><div className="history-card card-surface"><div className="card-heading"><div><div className="section-kicker">03 / memória de oficina</div><h2>Últimos cálculos</h2></div>{history.length > 0 && <button className="icon-button" onClick={clearHistory} aria-label="Limpar histórico"><Trash2 size={16} /></button>}</div>{history.length === 0 ? <div className="empty-history"><History size={22} /><p>Seus cálculos salvos aparecem aqui.<br /><span>Útil para comparar lotes e peças parecidas.</span></p></div> : <div className="history-list">{history.map((item) => <div className="history-row" key={item.id}><div className="history-bullet" /><div className="history-main"><strong>{item.material} <span>·</span> {item.shape}</strong><small>{item.summary} · {item.timestamp}</small></div><strong className="history-weight">{formatNumber(item.total)} kg</strong></div>)}</div>}</div><div className="quick-card"><div className="quick-top"><div className="quick-icon"><Ruler size={18} /></div><div><div className="section-kicker light">atalho de calculadora</div><h2>Redondo de aço</h2></div></div><p>Para aço carbono, use a constante de chão de fábrica:</p><div className="quick-formula">D × D × <b>0,00617</b> = kg/m</div><div className="quick-example">Ø 100 mm × 1.000 mm <strong>→ 61,7 kg</strong></div></div></section>

        <section className="ref-card card-surface"><div className="section-kicker">03 / tabela rápida</div><h2>Peso do aço sem calculadora</h2><p className="ref-sub">Multiplicador em kg/m (aço 7,85). Medidas em mm.</p>
          <div className="ref-grid">{[
            ["Chapa", "7,85 · t", "t = 3", "23,55 kg/m²"],
            ["Barra chata", "0,00785 · a · b", "40 × 5", "1,57 kg/m"],
            ["Redondo", "0,006165 · d²", "Ø20", "2,47 kg/m"],
            ["Quadrado", "0,00785 · a²", "20 × 20", "3,14 kg/m"],
            ["Tubo redondo", "0,02466 · t · (D − t)", "48,3 × 3,2", "3,56 kg/m"],
            ["Tubo retangular", "0,0157 · t · (a + b − 2t)", "60 × 40 × 3", "4,43 kg/m"],
            ["Cantoneira", "0,00785 · t · (a + b − t)", "50 × 50 × 5", "3,73 kg/m"],
            ["Outro metal", "× ρ / 7,85", "inox 7,90: + 0,6 %", "alumínio: × 0,344"],
          ].map(([n, f, e, r]) => <div key={n} className="ref-item"><strong>{n}</strong><code>{f}</code><small>{e}</small><b>{r}</b></div>)}</div>
          <p className="ref-sub">Tubo retangular e cantoneira sem raios de concordância. Densidades: aço 7,85 · inox 7,90 · alumínio 2,70 · cobre 8,96 · latão 8,50 · titânio 4,51 · ferro fundido 7,20 g/cm³.</p>
        </section>
        <footer className="footer"><div><b>PesoCerto</b> · calculadora de peso para usinagem</div><div>feito para medir melhor, movimentar com mais segurança</div></footer>
      </main>
    </div>
  );
}

function Input({ label, suffix, value, onChange }: { label: string; suffix: string; value: string; onChange: (value: string) => void }) {
  return <label className="input-wrap"><span>{label}</span><div className="input-shell"><input inputMode="decimal" type="number" min="0" step="any" value={value} onChange={(event) => onChange(event.target.value)} /><b>{suffix}</b></div></label>;
}

export default function Home() { return <App />; }
