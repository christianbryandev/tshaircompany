export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo

export interface DayHours {
  open: string;  // "HH:MM"
  close: string; // "HH:MM"
}

/** Dia ausente ou null = fechado. */
export type BusinessHours = Partial<Record<Weekday, DayHours | null>>;

export interface MediaAsset {
  /** Basename gerado pelo pipeline, sem extensão. Ex: "F3-morena-mechas-caramelo" */
  id: string;
  alt: string;
  /** Dimensões intrínsecas do original. Usadas para aspect-ratio (CLS zero). */
  width: number;
  height: number;
  /**
   * Larguras que o pipeline realmente gerou para este asset.
   * OBRIGATÓRIO e literal — o pipeline nunca faz upscale, então uma foto de
   * 828px não tem variante 1080 nem 1600. Anunciar largura inexistente no
   * srcSet faz o browser pedir um arquivo 404 e a imagem quebra.
   * O comando `npm run media` imprime a lista correta de cada asset.
   */
  widths: number[];
}

export interface VideoAsset {
  id: string;
  /** Texto para leitores de tela. Vazio marca o vídeo como decorativo. */
  alt: string;
  width: number;
  height: number;
  /** Duração real do clipe, usada para sincronizar a troca do hero. */
  durationMs?: number;
}

export interface BeforeAfterPair {
  id: string;
  label: string;
  before: MediaAsset;
  after: MediaAsset;
  /** Clipe que roda ao lado do comparador. */
  clip?: VideoAsset;
}

export type ServiceSlug =
  | 'cachos'
  | 'loiros'
  | 'cortes'
  | 'iluminacao'
  | 'finalizacao'
  | 'coloracao';

export interface Service {
  slug: ServiceSlug;
  /** "01".."06" */
  number: string;
  name: string;
  description: string;
  featured: boolean;
  image?: MediaAsset;
  video?: VideoAsset;
  /** Índice em SiteConfig["reviews"] da citação contextual deste serviço. */
  quoteReviewId?: string;
}

export interface Review {
  id: string;
  author: string;
  text: string;
  /** true = entra na rotação da seção dedicada. */
  featured: boolean;
}

export interface Professional {
  id: string;
  name: string;
  role: string;
}

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Toda a copy de interface. Nenhum componente escreve texto visível — trocar
 * de cliente é reescrever este bloco, sem abrir um único componente.
 */
export interface SectionsCopy {
  nav: NavItem[];
  ctaLabel: string;          // "Agendar horário"
  /** Frase curta de apoio no hero: o que o salão faz e para quem. */
  heroSupport: string;
  /** Ação secundária do hero, para quem prefere falar antes de agendar. */
  heroSecondaryCta: string;
  ctaLabelShort: string;     // "Agendar"
  menuOpenLabel: string;
  menuCloseLabel: string;
  transformations: {
    label: string;
    headline: string;
    beforeLabel: string;
    afterLabel: string;
    /**
     * Id da avaliação usada como citação contextual da seção. Sem este campo,
     * o componente precisaria buscar a review por id literal — exatamente o
     * que a arquitetura proíbe. Ausente ou sem correspondência = sem citação.
     */
    quoteReviewId?: string;
    /**
     * Prefixo do aria-label do comparador, composto como
     * `${compareLabelPrefix}: ${pair.label}`. É a única descrição que um
     * usuário de leitor de tela recebe do controle — copy de verdade, e por
     * isso pertence ao config como qualquer outra.
     */
    compareLabelPrefix: string;
  };
  gallery: { label: string; headline: string; ctaLabel: string };
  socialProof: {
    label: string;
    headline: string;
    /** Sufixo do total, ex.: "avaliações". `countPrefix` vira "Mais de". */
    countPrefix: string;
    countLabel: string;
    support: string;
    /** Texto acessível das estrelas, ex.: "Nota 5,0 de 5". */
    ratingLabel: string;
  };
  services: {
    label: string;
    headline: string;
    /** CTA de cada serviço; leva ao formulário já preenchido. */
    serviceCtaLabel: string;
  };
  reviews: { label: string; prevLabel: string; nextLabel: string };
  booking: {
    label: string;
    headline: string;
    serviceLabel: string;
    professionalLabel: string;
    professionalEmpty: string;
    dateLabel: string;
    /** Rótulo dos atalhos com os próximos dias abertos. */
    quickDatesLabel: string;
    timeLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    selectPlaceholder: string;
    submitLabel: string;
    closedMessage: string;
    errorMessage: string;
  };
  location: {
    label: string;
    directionsLabel: string;
    mapTitlePrefix: string;
    /** Rótulo exibido para dias sem expediente na lista de horários. */
    closedLabel: string;
  };
  weekdays: string[]; // 7 nomes, índice 0 = domingo
}

/**
 * Um trabalho na galeria. Foto ou vídeo, sempre com legenda: mídia sem
 * legenda vira enfeite — a visitante não sabe o que está vendo nem como pedir
 * aquilo. `serviceSlug` liga o item ao formulário já preenchido.
 */
export interface GalleryItem {
  id: string;
  caption: string;
  image?: MediaAsset;
  video?: VideoAsset;
  serviceSlug?: ServiceSlug;
}

/**
 * Reputação pública. Números afirmados no site precisam ser conferíveis por
 * qualquer visitante em 30 segundos — `checkedOn` registra quando alguém olhou
 * a fonte pela última vez, para o dado não envelhecer sem ninguém notar.
 * Sem `rating` ou sem `reviewCount`, a seção não renderiza.
 */
export interface SocialProof {
  /** Nota como texto, para preservar a vírgula decimal do pt-BR. */
  rating?: string;
  /** Máximo da escala, exibido nas estrelas. */
  ratingMax?: number;
  reviewCount?: number;
  /** Onde a nota vive, ex.: "no Google". */
  sourceLabel?: string;
  /** Link para a página de avaliações, se houver. */
  sourceUrl?: string;
  /** AAAA-MM-DD da última conferência na fonte. */
  checkedOn?: string;
}

export interface SiteConfig {
  brand: {
    name: string;
    tagline: string;
    /** Linhas do display do hero. Renderizadas uma por linha. */
    heroLines: string[];
    logo: { black: string; white: string; alt: string };
    /**
     * Data de abertura em `AAAA-MM-DD`. Guardada como data, e não como
     * "X anos", para o número exibido não envelhecer sozinho — e com dia e mês
     * para virar no aniversário, não em 1º de janeiro.
     */
    foundedOn?: string;
  };
  sections: SectionsCopy;
  contact: {
    whatsapp: string;      // só dígitos, com DDI. Ex: "5516997877577"
    whatsappDisplay: string;
    instagram: string;     // sem "@"
    address: {
      street: string;
      district: string;
      city: string;
      state: string;
      mapsQuery: string;
    };
  };
  businessHours: BusinessHours;
  /** Passo dos slots de horário em minutos. */
  slotStepMinutes: number;
  booking: {
    /** Placeholders: {nome} {servico} {profissional} {data} {horario} */
    messageTemplate: string;
    disclaimer: string;
  };
  services: Service[];
  professionals: Professional[];
  reviews: Review[];
  socialProof: SocialProof;
  transformations: BeforeAfterPair[];
  heroClips: VideoAsset[];
  heroImage?: MediaAsset;
  gallery: GalleryItem[];
  manifesto: {
    eyebrow: string;
    body: string[];
    /** Mídia que acompanha o texto. Sem ela a seção fica um bloco de texto solto. */
    media?: MediaAsset;
    /**
     * Fatos com origem verificável. `source` é a avaliação de onde a
     * afirmação sai — nada entra aqui sem alguém real ter dito.
     */
    facts: {
      /** Vazio quando `dynamic` calcula o valor em tempo de render. */
      value: string;
      label: string;
      source: string;
      /** `anosDeCasa` deriva de `brand.foundedYear`. */
      dynamic?: 'anosDeCasa';
    }[];
  };
  finalCta: { headline: string; video?: VideoAsset; image?: MediaAsset };
}
