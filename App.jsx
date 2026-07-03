import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Store, School, HeartPulse, Factory, Landmark, MapPin, Phone, Plus, Search,
  ChevronDown, ChevronRight, X, Trash2, Loader2, CheckCircle2, Circle
} from "lucide-react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

// Documentos únicos no Firestore (prefixo agenda_ para não colidir com
// as coleções do crm-marins-26 e do Logistica-Marins)
const CHECKINS_DOC = doc(db, "agenda_campo", "checkins");
const CUSTOM_LOCATIONS_DOC = doc(db, "agenda_campo", "custom-locations");

/* ---------------------------------------------------------------
   SEED DATA — levantamento de campo (Google Maps + fontes oficiais)
   ------------------------------------------------------------- */

let _seedId = 0;
const S = (bairro, localidade, tipo, nome, endereco, telefone = "", obs = "") => ({
  id: `seed-${_seedId++}`,
  bairro,
  localidade,
  tipo, // 'comercio' | 'publico' | 'industria'
  nome,
  endereco,
  telefone,
  obs,
  seed: true,
});

const CP = "conselheiro-paulino";

const CP_LOCALIDADES_ORDER = [
  "Centro de Conselheiro Paulino",
  "Jardim Califórnia",
  "Prado",
  "Fazenda da Laje",
  "Rui Sanglard",
  "Maria Teresa",
  "Jardim Ouro Preto",
  "Santo André",
  "São Jorge",
  "Parque das Flores",
  "Alto do Catete/Furnas",
  "Jardinlândia",
  "São Cristóvão",
  "Três Irmãos",
  "Lazareto",
  "Parque dos Lagos/Córrego Fundo",
];

const SEED = [
  // ---------------- CONSELHEIRO PAULINO ----------------
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Sanglar Modas", "Praça Lafayete Bravo, 15", "(22) 2527-1859"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Sanglar Promoções", "R. João Alberto Knust, 45", "(22) 99799-8114"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Lelívia Papelaria", "R. João Alberto Knust, 28 - Un. 2", "(22) 98858-7981"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Hzine Variedades", "R. João Alberto Knust, 28", "(22) 99246-1098"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Villamon (tecidos)", "R. João Alberto Knust, 12", "(22) 2527-6035"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Supermarket Fruit Center", "R. José De Queiroz, 139", "(22) 2527-2179"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Bazar Fogão & Cia", "R. Sebastião Pereira da Silva, 97", "(22) 2529-3410"),
  S(CP, "Centro de Conselheiro Paulino", "comercio", "Atacadão Imports", "R. Joaquim Pereira Bpo., 6", "(22) 99277-0359"),
  S(CP, "Centro de Conselheiro Paulino", "publico", "Posto de Saúde Dr. Waldir Costa", "R. José Ernesto Knust, 326-340", "(22) 2527-1420"),
  S(CP, "Centro de Conselheiro Paulino", "publico", "Escola Municipal Lafayette Bravo Filho", "R. Camuatama, 154", "(22) 2520-5321"),
  S(CP, "Centro de Conselheiro Paulino", "publico", "Escola Municipal Luiz Carlos Pecci", "R. Albertino Quadro Gama, 53", ""),
  S(CP, "Centro de Conselheiro Paulino", "publico", "Associação Vale de Luz", "R. Sebastião Pereira da Silva, 197", "(22) 2520-5602", "Instituição social / apoio a autistas"),

  S(CP, "Jardim Califórnia", "comercio", "Mercado União", "R. Júlio Alves de Amorim, 22", "(22) 3016-1407"),
  S(CP, "Jardim Califórnia", "comercio", "El Shaday (mercado)", "R. Júlio Alves de Amorim, 349", "(22) 98159-5237"),
  S(CP, "Jardim Califórnia", "comercio", "Distribuidora Barros", "R. Júlio Alves de Amorim, 134-238", ""),
  S(CP, "Jardim Califórnia", "comercio", "Lojão Do Abreu (material de construção)", "R. Joaquim da Rosa Pinheiro, 109", "(22) 99278-3256"),
  S(CP, "Jardim Califórnia", "comercio", "Farmácia California", "R. Mathilde de Queiroz da Silva, 89", ""),

  S(CP, "Prado", "comercio", "Sinder Magazine", "R. Pachêco do Almo, 159", "(22) 2527-1987"),
  S(CP, "Prado", "comercio", "Molafer (ferragens)", "R. Pachêco do Almo, 43", "(22) 2527-3031"),
  S(CP, "Prado", "comercio", "Prado Pneus", "Av. Gov. Roberto Silveira, 450", "(22) 2527-2029"),
  S(CP, "Prado", "comercio", "CCN Distribuidora", "Av. Nossa Sra. do Amparo, 2060", "(22) 2519-9900"),
  S(CP, "Prado", "comercio", "Centro Comercial Prado", "Av. Gov. Roberto Silveira, 3250", "(22) 99952-8569"),
  S(CP, "Prado", "publico", "Escola Municipal Décio Monteiro Soares", "Av. Nossa Sra. do Amparo, 3993", "(22) 2527-3857"),
  S(CP, "Prado", "industria", "3F - Fechaduras e Cadeados", "Av. Gov. Roberto Silveira, 3110", "(22) 2525-0030"),

  S(CP, "Fazenda da Laje", "comercio", "Mercearia do Glicério", "Estr. Fazenda da Laje", ""),
  S(CP, "Fazenda da Laje", "comercio", "Erickson Bandeiras", "Estr. Fazenda da Laje, 620", "(22) 2540-1939"),

  S(CP, "Rui Sanglard", "comercio", "Mercado Nego Velho", "R. José Acedino Pinto, 581", ""),
  S(CP, "Rui Sanglard", "comercio", "Delícias da Kell", "R. Irmãos Amorim", "(22) 98803-4595"),

  S(CP, "Maria Teresa", "comercio", "Mercado e Padaria Maria Teresa", "R. Luiz Carestiato, 431 - Pq. Maria Teresa", ""),

  S(CP, "Jardim Ouro Preto", "comercio", "Mercado JD do Espírito Santo (açougue)", "R. João Cruzal Amorim, 132-172", "(22) 3261-1131"),
  S(CP, "Jardim Ouro Preto", "comercio", "Diversos (material de construção)", "R. Mário Bini, 30", "(22) 99268-4554"),

  S(CP, "Santo André", "comercio", "Santo André Materiais de Construção", "R. Santo André, 16", "(22) 2527-1580"),
  S(CP, "Santo André", "industria", "Isero Indústria e Comércio", "R. Francisco Luís Fernandes, 614", "(22) 2527-6065"),

  S(CP, "São Jorge", "comercio", "Casa São Jorge (material de construção)", "R. Pedro Brust, 71 - lj 3", "(22) 2542-4088"),

  S(CP, "Parque das Flores", "publico", "Escola Municipal Isabel Gomes de Siqueira", "R. Rufino Siqueira, s/n", "(22) 2520-5307"),
  S(CP, "Parque das Flores", "industria", "Stam Fechaduras e Cadeados", "R. Sebastião Martins, 871", "(22) 2525-1000"),
  S(CP, "Parque das Flores", "industria", "União Mundial (ferragens)", "R. Antônio Luiz de Souza Maia, 31", "(22) 2533-9350"),

  // localidades sem dados cadastrados — ficam vazias de propósito, para a equipe preencher em campo

  // ---------------- OLARIA ----------------
  S("olaria", null, "comercio", "Mimar Lingerie", "R. Pres. Raul Veiga, 162", "(22) 2533-5397"),
  S("olaria", null, "comercio", "Polo de Moda Íntima de Nova Friburgo", "R. Pres. Raul Veiga, 127", "(22) 98154-3611"),
  S("olaria", null, "comercio", "Mercadinho the Intimate Fashion", "R. Pres. Raul Veiga, 156", "(22) 2519-2519"),
  S("olaria", null, "comercio", "Loja Laiz Bach", "R. Pres. Getúlio Vargas, 20", "(22) 98842-4628"),
  S("olaria", null, "comercio", "Thailu Lingerie", "R. Pres. Raul Veiga, 154", "(22) 2522-0311"),
  S("olaria", null, "comercio", "São Cypriano Com. Ind. Ltda", "R. Pres. Getúlio Vargas, 121", "(22) 2522-9545"),
  S("olaria", null, "comercio", "Monthal Olaria", "R. Pref. Gustavo Líra, 176", "(22) 99205-4528"),
  S("olaria", null, "comercio", "Laços Criwall", "Rua Folly, 38", "(22) 2522-3373"),
  S("olaria", null, "publico", "Posto de Saúde Tunney Kassuga", "Olaria", "(22) 2543-6281"),
  S("olaria", null, "publico", "USF de Olaria I", "R. Xingu, 02", "(22) 2528-0438"),
  S("olaria", null, "publico", "USF de Olaria II", "R. Espírito Santo, 09 - Bela Vista", "(22) 2522-8302"),
  S("olaria", null, "publico", "Escola Municipal Patrícia Jonas Santana", "R. São Paulo - Bela Vista", "(22) 2526-5563"),

  // ---------------- AMPARO ----------------
  S("amparo", null, "comercio", "Atacadão dos Brincos", "R. Antônio Lugon - Jd. do Éden", "(22) 99981-9371"),
  S("amparo", null, "comercio", "WR Acessórios e Eletrônicos", "R. Dez de Outubro", "(22) 98134-2212"),
  S("amparo", null, "comercio", "Açougue e Mercado Sayuri - Muniz", "Rua Lays / R. Folly", "(22) 98805-7811"),
  S("amparo", null, "comercio", "Drogaria Amparo", "R. Dez de Outubro, 148", "(22) 99880-5882"),
  S("amparo", null, "comercio", "J M Rações AgroPet", "R. Maria Constância Pereira da Rosa Folly", "(22) 99838-9149"),
  S("amparo", null, "comercio", "Donana Delícias", "RJ-150", "(22) 99913-3403"),
  S("amparo", null, "comercio", "Rocha Forte Artefatos de Cimento", "Estrada do Amparo, km 8,5", "(22) 99998-2730"),
  S("amparo", null, "publico", "Estratégia Saúde da Família do Amparo", "R. Antônio Lugon", "(22) 2541-1365"),
  S("amparo", null, "publico", "Escola Hermenegildo Gripp", "R. Antônio Lugon", ""),
  S("amparo", null, "publico", "Escola Tiradentes", "Amparo", "(22) 99746-3642"),

  // ---------------- CHÁCARA DO PARAÍSO ----------------
  S("chacara-paraiso", null, "comercio", "Mercado Bohrer", "R. Izelino Maduro", "(22) 2519-7428"),
  S("chacara-paraiso", null, "comercio", "Drogaria Paraíso", "R. Lair Rocha Turque, 42", "(22) 99765-3888"),
  S("chacara-paraiso", null, "comercio", "Armazém Senra", "Estr. Friburgo-Amparo (RJ-130), km 7", "(22) 98132-0708"),
  S("chacara-paraiso", null, "comercio", "Agropecuária Paraíso", "R. Izelino Maduro, 684", "(22) 2528-6295"),
  S("chacara-paraiso", null, "comercio", "Rancho Friburgo", "R. Izelino Maduro, 470", "(22) 99745-4937"),
  S("chacara-paraiso", null, "comercio", "Horto Paraíso", "Estr. Cel. Héber Alves da Costa, 782", "(22) 99946-4488"),
  S("chacara-paraiso", null, "publico", "Colégio Estadual Julio Salusse", "R. Izelino Maduro, s/n", "(22) 2533-1847"),
  S("chacara-paraiso", null, "publico", "CMEI Alaene Pacheco Breder", "Av. Nossa Sra. do Amparo, 3465", ""),
  S("chacara-paraiso", null, "publico", "USF de Nova Suíça", "R. Moisés de Moraes Filho, 1", "(22) 2521-7569"),

  // ---------------- PERISSÊ ----------------
  S("perisse", null, "comercio", "Mercadinho Perissê", "R. Mal. Floriano Peixoto, 176", "(22) 2522-9554"),
  S("perisse", null, "comercio", "Casa Friburgo - Loja 5", "R. Mal. Floriano Peixoto, 132", "(22) 99277-9340"),
  S("perisse", null, "comercio", "Nova Papoo Descartáveis", "R. Visconde do Rio Branco, 199", "(22) 2521-1100"),
  S("perisse", null, "comercio", "Plaspu", "R. Visconde do Rio Branco, 197", ""),
  S("perisse", null, "comercio", "Papelaria Tanajura", "R. Cmte. Ribeiro de Campos, 3", "(22) 99783-2375"),
  S("perisse", null, "publico", "Centro Municipal de Educação Infantil Jamille Constantino Klein", "R. Mal. Floriano Peixoto, 37", "(22) 2522-7337"),
  S("perisse", null, "publico", "CE Doutor João Bazet", "R. Cel. Zamith, s/n - Ypu (limite)", "(22) 2533-1126"),

  // ---------------- CORDOEIRA ----------------
  S("cordoeira", null, "comercio", "Inspiração Lingerie", "R. Roberto Martins, 120", "(22) 2519-2666"),
  S("cordoeira", null, "comercio", "B JHOW Modas", "R. Hortelã", "(22) 99775-3777"),
  S("cordoeira", null, "comercio", "Loja Dréz Lingerie", "R. Emília Falchetto, 63", "(22) 98107-7805"),
  S("cordoeira", null, "comercio", "Suely Confecção", "R. Edith Pinheiros de Farias, 84 - Fundos", "(22) 2526-2278"),
  S("cordoeira", null, "comercio", "Loja Celular", "R. Fernando Ennes", ""),
  S("cordoeira", null, "comercio", "Márcio Artes Gráficas", "R. Eugênio Thuler, 306", "(22) 99982-7909"),
  S("cordoeira", null, "publico", "Centro Municipal de Educação e Saúde Padre Rafael", "R. Darcília dos Santos, 61", "(22) 99976-5714"),
  S("cordoeira", null, "publico", "Posto de Saúde de Cordoeira", "R. Darcília dos Santos, s/n", "(22) 2522-2448"),

  // ---------------- VARGINHA ----------------
  S("varginha", null, "comercio", "Mercado Pepê e Gabriel", "R. Anna Sartoli Catarcione", "(22) 2519-3052"),
  S("varginha", null, "comercio", "Milhorance Rações", "R. Leonino Dutra, 31", "(22) 2521-8446"),
  S("varginha", null, "comercio", "Rayner Presentes", "R. Francisco Lopes, 178", "(22) 99966-1870"),
  S("varginha", null, "comercio", "Drogaria Varginha", "R. Rancho Alegre", "(22) 99272-8946"),
  S("varginha", null, "comercio", "Hortifruti Varginha", "Tv. Luiza Klein, 130", "(22) 99239-1075"),
  S("varginha", null, "comercio", "Loja do Vasco RJ", "R. Leonino Dutra", "(22) 2523-0297"),
  S("varginha", null, "publico", "USF Varginha", "R. Francisco Lopes, 178", ""),
  S("varginha", null, "publico", "Escola Municipal Juscelino Kubitschek de Oliveira", "R. Rancho Alegre", ""),
  S("varginha", null, "publico", "Centro Municipal de Educação Infantil Emília A. Ferreira", "R. Leonino Dutra, 17", ""),
];

const BAIRROS = [
  { key: CP, nome: "Conselheiro Paulino", cor: "#0d9488" },
  { key: "olaria", nome: "Olaria", cor: "#be123c" },
  { key: "amparo", nome: "Amparo", cor: "#15803d" },
  { key: "chacara-paraiso", nome: "Chácara do Paraíso", cor: "#c2410c" },
  { key: "perisse", nome: "Perissê", cor: "#7e22ce" },
  { key: "cordoeira", nome: "Cordoeira", cor: "#1d4ed8" },
  { key: "varginha", nome: "Varginha", cor: "#0891b2" },
];

const TIPO_META = {
  comercio: { label: "Comércios", icon: Store },
  publico: { label: "Instrumentos públicos", icon: Landmark },
  industria: { label: "Indústrias / grandes empregadores", icon: Factory },
};

function iconForPublico(nome) {
  const n = nome.toLowerCase();
  if (n.includes("escola") || n.includes("cmei") || n.includes("educa") || n.includes("colégio")) return School;
  if (n.includes("saúde") || n.includes("usf") || n.includes("posto")) return HeartPulse;
  return Landmark;
}

function slugify(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const EXTRA_PALETTE = ["#ea580c", "#0369a1", "#7c3aed", "#059669", "#db2777", "#ca8a04", "#4338ca", "#9d174d", "#16a34a"];

/* ---------------------------------------------------------------
   APP
   ------------------------------------------------------------- */

export default function App() {
  const [checkins, setCheckins] = useState({});
  const [customLocations, setCustomLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState(false);
  const [activeBairro, setActiveBairro] = useState(CP);
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [stampPulse, setStampPulse] = useState(null);

  useEffect(() => {
    let gotCheckins = false;
    let gotCustom = false;
    const maybeStopLoading = () => {
      if (gotCheckins && gotCustom) setLoading(false);
    };

    const unsubCheckins = onSnapshot(
      CHECKINS_DOC,
      (snap) => {
        setCheckins(snap.exists() ? snap.data() : {});
        gotCheckins = true;
        maybeStopLoading();
      },
      () => {
        setCheckins({});
        gotCheckins = true;
        maybeStopLoading();
      }
    );

    const unsubCustom = onSnapshot(
      CUSTOM_LOCATIONS_DOC,
      (snap) => {
        setCustomLocations(snap.exists() && snap.data().items ? snap.data().items : []);
        gotCustom = true;
        maybeStopLoading();
      },
      () => {
        setCustomLocations([]);
        gotCustom = true;
        maybeStopLoading();
      }
    );

    return () => {
      unsubCheckins();
      unsubCustom();
    };
  }, []);

  const allLocations = useMemo(() => [...SEED, ...customLocations], [customLocations]);

  const toggleCheckin = useCallback(
    async (id) => {
      setCheckins((prev) => {
        const wasChecked = !!prev[id]?.checked;
        const next = {
          ...prev,
          [id]: wasChecked ? { checked: false } : { checked: true, checkedAt: new Date().toISOString() },
        };
        (async () => {
          try {
            await setDoc(CHECKINS_DOC, next);
            setSaveError(false);
          } catch (e) {
            setSaveError(true);
          }
        })();
        if (!wasChecked) {
          setStampPulse(id);
          setTimeout(() => setStampPulse(null), 650);
        }
        return next;
      });
    },
    []
  );

  const addLocation = useCallback(async (form) => {
    const loc = {
      id: `custom-${Date.now()}`,
      bairro: form.bairro,
      bairroLabel: form.bairroLabel,
      localidade: form.localidade || null,
      tipo: form.tipo,
      nome: form.nome,
      endereco: form.endereco,
      telefone: form.telefone,
      obs: form.obs,
      seed: false,
    };
    setCustomLocations((prev) => {
      const next = [...prev, loc];
      (async () => {
        try {
          await setDoc(CUSTOM_LOCATIONS_DOC, { items: next });
          setSaveError(false);
        } catch (e) {
          setSaveError(true);
        }
      })();
      return next;
    });
    setShowAddForm(false);
  }, []);

  const deleteLocation = useCallback(async (id) => {
    setCustomLocations((prev) => {
      const next = prev.filter((l) => l.id !== id);
      (async () => {
        try {
          await setDoc(CUSTOM_LOCATIONS_DOC, { items: next });
        } catch (e) {}
      })();
      return next;
    });
    setCheckins((prev) => {
      const next = { ...prev };
      delete next[id];
      (async () => {
        try {
          await setDoc(CHECKINS_DOC, next);
        } catch (e) {}
      })();
      return next;
    });
  }, []);

  const bairroLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLocations.filter((l) => {
      if (l.bairro !== activeBairro) return false;
      if (!q) return true;
      return (
        l.nome.toLowerCase().includes(q) ||
        l.endereco.toLowerCase().includes(q) ||
        (l.localidade || "").toLowerCase().includes(q)
      );
    });
  }, [allLocations, activeBairro, search]);

  // Bairros dinâmicos: os 7 fixos + qualquer bairro novo criado no formulário de adicionar local
  const dynamicBairros = useMemo(() => {
    const map = new Map();
    BAIRROS.forEach((b) => map.set(b.key, { key: b.key, nome: b.nome, cor: b.cor }));
    let paletteIdx = 0;
    allLocations.forEach((l) => {
      if (!map.has(l.bairro)) {
        const cor = EXTRA_PALETTE[paletteIdx % EXTRA_PALETTE.length];
        paletteIdx += 1;
        map.set(l.bairro, { key: l.bairro, nome: l.bairroLabel || l.bairro, cor });
      }
    });
    return Array.from(map.values());
  }, [allLocations]);

  const progressByBairro = useMemo(() => {
    const map = {};
    dynamicBairros.forEach((b) => (map[b.key] = { total: 0, done: 0 }));
    allLocations.forEach((l) => {
      if (!map[l.bairro]) return;
      map[l.bairro].total += 1;
      if (checkins[l.id]?.checked) map[l.bairro].done += 1;
    });
    return map;
  }, [allLocations, dynamicBairros, checkins]);

  const overallProgress = useMemo(() => {
    let total = 0,
      done = 0;
    Object.values(progressByBairro).forEach((p) => {
      total += p.total;
      done += p.done;
    });
    return { total, done };
  }, [progressByBairro]);

  // Um bairro é "agrupado por localidade" se tiver pelo menos um local com localidade preenchida
  const activeBairroHasLocalidades = useMemo(
    () => allLocations.some((l) => l.bairro === activeBairro && l.localidade),
    [allLocations, activeBairro]
  );

  const localidadeOrder = useMemo(() => {
    if (activeBairro === CP) {
      const extras = [];
      bairroLocations.forEach((l) => {
        const loc = l.localidade || "Outros";
        if (!CP_LOCALIDADES_ORDER.includes(loc) && loc !== "Outros" && !extras.includes(loc)) extras.push(loc);
      });
      return [...CP_LOCALIDADES_ORDER, ...extras];
    }
    const order = [];
    bairroLocations.forEach((l) => {
      const loc = l.localidade || "Outros";
      if (!order.includes(loc)) order.push(loc);
    });
    if (order.includes("Outros")) return [...order.filter((o) => o !== "Outros"), "Outros"];
    return order;
  }, [bairroLocations, activeBairro]);

  const groupedForRender = useMemo(() => {
    if (activeBairroHasLocalidades) {
      const byLoc = {};
      localidadeOrder.forEach((loc) => (byLoc[loc] = []));
      bairroLocations.forEach((l) => {
        const key = l.localidade || "Outros";
        if (!byLoc[key]) byLoc[key] = [];
        byLoc[key].push(l);
      });
      return Object.entries(byLoc);
    } else {
      const byTipo = { comercio: [], publico: [], industria: [] };
      bairroLocations.forEach((l) => {
        if (!byTipo[l.tipo]) byTipo[l.tipo] = [];
        byTipo[l.tipo].push(l);
      });
      return Object.entries(byTipo);
    }
  }, [bairroLocations, activeBairroHasLocalidades, localidadeOrder]);

  const bairroSuggestions = useMemo(() => dynamicBairros.map((b) => b.nome), [dynamicBairros]);
  const localidadeSuggestions = useMemo(() => {
    const set = new Set(CP_LOCALIDADES_ORDER);
    allLocations.forEach((l) => {
      if (l.localidade) set.add(l.localidade);
    });
    return Array.from(set);
  }, [allLocations]);

  const activeBairroLabel = dynamicBairros.find((b) => b.key === activeBairro)?.nome || activeBairro;

  const toggleGroup = (key) => setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  if (loading) {
    return (
      <div className="app-shell loading-shell">
        <Loader2 className="spin" size={28} />
        <p>Carregando agenda de campo…</p>
        <Styles />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-top">
          <div>
            <p className="eyebrow">Campanha Marcos Marins 2026</p>
            <h1>Agenda de Campo</h1>
          </div>
          <div className="progress-ring">
            <svg viewBox="0 0 44 44" width="52" height="52">
              <circle cx="22" cy="22" r="19" className="ring-bg" />
              <circle
                cx="22"
                cy="22"
                r="19"
                className="ring-fg"
                style={{
                  strokeDasharray: 2 * Math.PI * 19,
                  strokeDashoffset:
                    2 * Math.PI * 19 * (1 - (overallProgress.total ? overallProgress.done / overallProgress.total : 0)),
                }}
              />
            </svg>
            <span className="progress-num">
              {overallProgress.done}/{overallProgress.total}
            </span>
          </div>
        </div>

        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Buscar local, endereço ou localidade…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="icon-btn" onClick={() => setSearch("")}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="tabs">
          {dynamicBairros.map((b) => {
            const p = progressByBairro[b.key] || { total: 0, done: 0 };
            const active = activeBairro === b.key;
            return (
              <button
                key={b.key}
                className={`tab ${active ? "tab-active" : ""}`}
                style={active ? { background: b.cor, borderColor: b.cor } : { borderColor: b.cor, color: b.cor }}
                onClick={() => setActiveBairro(b.key)}
              >
                {b.nome}
                <span className="tab-count">
                  {p.done}/{p.total}
                </span>
              </button>
            );
          })}
          <button className="tab tab-add" onClick={() => setShowAddForm(true)}>
            <Plus size={13} /> bairro
          </button>
        </div>
      </header>

      <main className="content">
        {groupedForRender.map(([groupKey, items]) => {
          const isCollapsed = collapsed[groupKey];
          if (activeBairroHasLocalidades) {
            return (
              <section key={groupKey} className="loc-group">
                <button className="loc-group-header" onClick={() => toggleGroup(groupKey)}>
                  {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  <span className="loc-group-title">{groupKey}</span>
                  <span className="loc-group-count">{items.length}</span>
                </button>
                {!isCollapsed && (
                  <div className="loc-group-body">
                    {items.length === 0 ? (
                      <EmptyState onAdd={() => setShowAddForm(groupKey)} />
                    ) : (
                      items.map((l) => (
                        <LocationCard
                          key={l.id}
                          loc={l}
                          checked={!!checkins[l.id]?.checked}
                          checkedAt={checkins[l.id]?.checkedAt}
                          pulse={stampPulse === l.id}
                          onToggle={() => toggleCheckin(l.id)}
                          onDelete={!l.seed ? () => deleteLocation(l.id) : null}
                          bairroColor={dynamicBairros.find((b) => b.key === activeBairro)?.cor}
                        />
                      ))
                    )}
                  </div>
                )}
              </section>
            );
          } else {
            const meta = TIPO_META[groupKey];
            if (!meta) return null;
            const Icon = meta.icon;
            return (
              <section key={groupKey} className="loc-group">
                <button className="loc-group-header" onClick={() => toggleGroup(groupKey)}>
                  {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  <Icon size={15} />
                  <span className="loc-group-title">{meta.label}</span>
                  <span className="loc-group-count">{items.length}</span>
                </button>
                {!isCollapsed && (
                  <div className="loc-group-body">
                    {items.length === 0 ? (
                      <EmptyState onAdd={() => setShowAddForm(true)} />
                    ) : (
                      items.map((l) => (
                        <LocationCard
                          key={l.id}
                          loc={l}
                          checked={!!checkins[l.id]?.checked}
                          checkedAt={checkins[l.id]?.checkedAt}
                          pulse={stampPulse === l.id}
                          onToggle={() => toggleCheckin(l.id)}
                          onDelete={!l.seed ? () => deleteLocation(l.id) : null}
                          bairroColor={dynamicBairros.find((b) => b.key === activeBairro)?.cor}
                        />
                      ))
                    )}
                  </div>
                )}
              </section>
            );
          }
        })}
      </main>

      <button className="fab" onClick={() => setShowAddForm(true)}>
        <Plus size={22} />
      </button>

      {saveError && <div className="toast-error">Não consegui salvar agora. Tente de novo em instantes.</div>}

      {showAddForm && (
        <AddLocationSheet
          defaultBairro={activeBairroLabel}
          defaultLocalidade={typeof showAddForm === "string" ? showAddForm : ""}
          bairroSuggestions={bairroSuggestions}
          localidadeSuggestions={localidadeSuggestions}
          onClose={() => setShowAddForm(false)}
          onSubmit={addLocation}
        />
      )}

      <Styles />
    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="empty-state">
      <p>Nenhum local cadastrado aqui ainda.</p>
      <button className="link-btn" onClick={onAdd}>
        + Adicionar o primeiro
      </button>
    </div>
  );
}

function LocationCard({ loc, checked, checkedAt, pulse, onToggle, onDelete, bairroColor }) {
  const Icon = loc.tipo === "publico" ? iconForPublico(loc.nome) : TIPO_META[loc.tipo]?.icon || Store;
  return (
    <div className={`loc-card ${checked ? "loc-card-done" : ""}`}>
      <button className="check-zone" onClick={onToggle} aria-label={checked ? "Desmarcar visita" : "Marcar como visitado"}>
        {checked ? <CheckCircle2 size={22} style={{ color: bairroColor || "#0d9488" }} /> : <Circle size={22} className="circle-off" />}
      </button>
      <div className="loc-info" onClick={onToggle}>
        <div className="loc-name-row">
          <Icon size={13} className="loc-type-icon" />
          <h3>{loc.nome}</h3>
        </div>
        <p className="loc-address">
          <MapPin size={11} /> {loc.endereco}
        </p>
        {loc.telefone && (
          <p className="loc-phone">
            <Phone size={11} /> {loc.telefone}
          </p>
        )}
        {loc.obs && <p className="loc-obs">{loc.obs}</p>}
        {checked && checkedAt && (
          <p className="loc-checked-at">
            visitado em {new Date(checkedAt).toLocaleDateString("pt-BR")} às{" "}
            {new Date(checkedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
      </div>
      {onDelete && (
        <button className="icon-btn delete-btn" onClick={onDelete} aria-label="Remover local">
          <Trash2 size={14} />
        </button>
      )}
      {pulse && <span className="stamp">visitado</span>}
    </div>
  );
}

function AddLocationSheet({
  defaultBairro,
  defaultLocalidade,
  bairroSuggestions,
  localidadeSuggestions,
  onClose,
  onSubmit,
}) {
  const [bairro, setBairro] = useState(defaultBairro || "");
  const [localidade, setLocalidade] = useState(defaultLocalidade || "");
  const [tipo, setTipo] = useState("comercio");
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [telefone, setTelefone] = useState("");
  const [obs, setObs] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome.trim() || !endereco.trim() || !bairro.trim()) return;
    onSubmit({
      bairro: slugify(bairro) || "sem-bairro",
      bairroLabel: bairro.trim(),
      localidade: localidade.trim() || null,
      tipo,
      nome: nome.trim(),
      endereco: endereco.trim(),
      telefone: telefone.trim(),
      obs: obs.trim(),
    });
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="sheet-header">
          <h2>Adicionar local</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <label>
          Bairro (digite um existente ou crie um novo)
          <input
            list="bairro-suggestions"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            placeholder="Ex: Olaria, ou um bairro novo"
            required
          />
          <datalist id="bairro-suggestions">
            {bairroSuggestions.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>

        <label>
          Localidade / sub-bairro (opcional)
          <input
            list="localidade-suggestions"
            value={localidade}
            onChange={(e) => setLocalidade(e.target.value)}
            placeholder="Deixe em branco se não houver sub-divisão"
          />
          <datalist id="localidade-suggestions">
            {localidadeSuggestions.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>

        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="comercio">Comércio</option>
            <option value="publico">Instrumento público</option>
            <option value="industria">Indústria / empregador</option>
          </select>
        </label>

        <label>
          Nome do local
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Padaria do Zé" required />
        </label>

        <label>
          Endereço
          <input value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Ex: R. Exemplo, 123" required />
        </label>

        <label>
          Telefone (opcional)
          <input value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(22) 9xxxx-xxxx" />
        </label>

        <label>
          Observação (opcional)
          <textarea value={obs} onChange={(e) => setObs(e.target.value)} rows={2} placeholder="Ponto de referência, contato, etc." />
        </label>

        <button type="submit" className="submit-btn">
          Salvar local
        </button>
      </form>
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      * { box-sizing: border-box; }

      .app-shell {
        font-family: 'Inter', -apple-system, sans-serif;
        background: #EEF1EA;
        color: #1E2A22;
        min-height: 100vh;
        max-width: 480px;
        margin: 0 auto;
        padding-bottom: 90px;
        position: relative;
      }

      .loading-shell {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        gap: 12px;
        color: #5C6B5F;
      }
      .spin { animation: spin 1s linear infinite; color: #2F6F4E; }
      @keyframes spin { to { transform: rotate(360deg); } }

      .header {
        background: #1E2A22;
        color: #EEF1EA;
        padding: 20px 18px 14px;
        border-radius: 0 0 20px 20px;
        position: sticky;
        top: 0;
        z-index: 20;
      }
      .header-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 14px;
      }
      .eyebrow {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 10.5px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #9BB09E;
        margin-bottom: 2px;
      }
      .header h1 {
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 700;
        font-size: 24px;
        letter-spacing: -0.01em;
      }

      .progress-ring { position: relative; width: 52px; height: 52px; flex-shrink: 0; }
      .progress-ring svg { transform: rotate(-90deg); }
      .ring-bg { fill: none; stroke: #3A4A3D; stroke-width: 4; }
      .ring-fg { fill: none; stroke: #B08D3D; stroke-width: 4; stroke-linecap: round; transition: stroke-dashoffset 0.4s ease; }
      .progress-num {
        position: absolute; inset: 0;
        display: flex; align-items: center; justify-content: center;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 10px;
        font-weight: 500;
      }

      .search-box {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.14);
        border-radius: 10px;
        padding: 9px 12px;
        margin-bottom: 12px;
        color: #C9D4CB;
      }
      .search-box input {
        background: transparent;
        border: none;
        outline: none;
        color: #EEF1EA;
        font-family: 'Inter', sans-serif;
        font-size: 13.5px;
        flex: 1;
      }
      .search-box input::placeholder { color: #7C8A7F; }

      .tabs {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 2px;
        scrollbar-width: none;
      }
      .tabs::-webkit-scrollbar { display: none; }
      .tab {
        flex-shrink: 0;
        font-family: 'Inter', sans-serif;
        font-weight: 600;
        font-size: 12.5px;
        padding: 7px 12px;
        border-radius: 999px;
        border: 1.5px solid;
        background: transparent;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
      }
      .tab-active { color: white !important; }
      .tab-count {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 10px;
        opacity: 0.85;
      }
      .tab-add {
        border-color: #5C6B5F !important;
        color: #C9D4CB !important;
      }

      .content {
        padding: 16px 14px 0;
      }

      .loc-group {
        margin-bottom: 12px;
        background: white;
        border-radius: 12px;
        border: 1px solid #DDE3D9;
        overflow: hidden;
      }
      .loc-group-header {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 14px;
        background: #F6F5EE;
        border: none;
        cursor: pointer;
        text-align: left;
        color: #1E2A22;
      }
      .loc-group-title {
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 700;
        font-size: 13.5px;
        flex: 1;
      }
      .loc-group-count {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 11px;
        color: #7C8A7F;
        background: #E8E6DA;
        padding: 2px 7px;
        border-radius: 8px;
      }
      .loc-group-body { padding: 8px; }

      .empty-state {
        padding: 16px 10px;
        text-align: center;
        color: #90998F;
        font-size: 12.5px;
      }
      .link-btn {
        background: none;
        border: none;
        color: #2F6F4E;
        font-weight: 600;
        font-size: 12.5px;
        cursor: pointer;
        margin-top: 4px;
      }

      .loc-card {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 11px 10px;
        border-radius: 9px;
        margin-bottom: 4px;
        position: relative;
        transition: background 0.15s;
      }
      .loc-card:hover { background: #F6F5EE; }
      .loc-card-done { background: #F2F7F3; }
      .check-zone { background: none; border: none; cursor: pointer; padding: 2px; flex-shrink: 0; margin-top: 1px; }
      .circle-off { color: #C7CFC5; }
      .loc-info { flex: 1; cursor: pointer; min-width: 0; }
      .loc-name-row { display: flex; align-items: center; gap: 5px; }
      .loc-type-icon { color: #90998F; flex-shrink: 0; }
      .loc-info h3 { font-size: 13.5px; font-weight: 600; color: #1E2A22; }
      .loc-card-done .loc-info h3 { color: #5C6B5F; text-decoration: line-through; text-decoration-color: #B0BCAE; }
      .loc-address, .loc-phone {
        display: flex; align-items: center; gap: 4px;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 11px;
        color: #7C8A7F;
        margin-top: 2px;
      }
      .loc-obs { font-size: 11.5px; color: #90998F; font-style: italic; margin-top: 3px; }
      .loc-checked-at { font-size: 10.5px; color: #B08D3D; margin-top: 3px; font-family: 'IBM Plex Mono', monospace; }
      .delete-btn { color: #B0463A; opacity: 0.6; flex-shrink: 0; }
      .delete-btn:hover { opacity: 1; }

      .stamp {
        position: absolute;
        top: 6px;
        right: 34px;
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 700;
        font-size: 10px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #2F6F4E;
        border: 2px solid #2F6F4E;
        border-radius: 4px;
        padding: 1px 6px;
        transform: rotate(-8deg) scale(1);
        animation: stampIn 0.6s ease;
        pointer-events: none;
      }
      @keyframes stampIn {
        0% { transform: rotate(-8deg) scale(2.2); opacity: 0; }
        40% { opacity: 1; }
        100% { transform: rotate(-8deg) scale(1); opacity: 1; }
      }

      .icon-btn {
        background: none;
        border: none;
        cursor: pointer;
        color: inherit;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 4px;
      }

      .fab {
        position: fixed;
        bottom: 22px;
        right: calc(50% - 240px + 18px);
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: #2F6F4E;
        color: white;
        border: none;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 16px rgba(47,111,78,0.4);
        cursor: pointer;
        z-index: 30;
      }
      @media (max-width: 480px) {
        .fab { right: 18px; }
      }

      .toast-error {
        position: fixed;
        bottom: 86px;
        left: 50%;
        transform: translateX(-50%);
        background: #B0463A;
        color: white;
        font-size: 12px;
        padding: 8px 14px;
        border-radius: 8px;
        z-index: 40;
      }

      .sheet-overlay {
        position: fixed;
        inset: 0;
        background: rgba(30,42,34,0.5);
        display: flex;
        align-items: flex-end;
        justify-content: center;
        z-index: 50;
      }
      .sheet {
        background: white;
        width: 100%;
        max-width: 480px;
        border-radius: 18px 18px 0 0;
        padding: 18px 18px 26px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 88vh;
        overflow-y: auto;
      }
      .sheet-header { display: flex; justify-content: space-between; align-items: center; }
      .sheet-header h2 { font-family: 'Space Grotesk', sans-serif; font-size: 18px; }
      .sheet label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        font-weight: 600;
        color: #5C6B5F;
      }
      .sheet input, .sheet select, .sheet textarea {
        font-family: 'Inter', sans-serif;
        font-size: 14px;
        padding: 9px 10px;
        border-radius: 8px;
        border: 1.5px solid #DDE3D9;
        outline: none;
        color: #1E2A22;
        resize: none;
      }
      .sheet input:focus, .sheet select:focus, .sheet textarea:focus { border-color: #2F6F4E; }
      .submit-btn {
        margin-top: 6px;
        background: #2F6F4E;
        color: white;
        border: none;
        border-radius: 10px;
        padding: 12px;
        font-weight: 700;
        font-size: 14px;
        cursor: pointer;
        font-family: 'Space Grotesk', sans-serif;
      }
    `}</style>
  );
}
