import { HeroScene } from './three/HeroScene.js';
import { AutomationScene } from './three/AutomationScene.js';

const AUTOMATION_MODES = {
  'ai-bot': {
    badge: 'FLUJO CONVERSACIONAL IA',
    kpi: 'Respuesta < 2 seg',
    hudLabel: 'Núcleo: Bots de IA 24/7',
    telemetry: 'LATENCIA: 18ms · NODOS: 7',
    description:
      'Un agente inteligente conectado a WhatsApp, sitio web y tu base de conocimiento atiende dudas, califica prospectos, cotiza servicios y agenda reuniones directo en tu calendario.',
    steps: [
      {
        num: '01',
        title: 'Captura multicanal',
        desc: 'WhatsApp Business, chat web o formulario inteligente.',
      },
      {
        num: '02',
        title: 'Comprensión contextual con IA',
        desc: 'Consulta catálogo, reglas comerciales e historial del cliente.',
      },
      {
        num: '03',
        title: 'Acción & registro en CRM',
        desc: 'Asigna score, etiqueta el lead y agenda cita sin fricción.',
      },
      {
        num: '04',
        title: 'Seguimiento autónomo',
        desc: 'Notifica al equipo comercial o envía recordatorios automáticos.',
      },
    ],
  },
  marketing: {
    badge: 'MOTOR DE GROWTH & EMBUDO',
    kpi: '+3.4x conversión',
    hudLabel: 'Núcleo: Marketing Automatizado',
    telemetry: 'EMBUDOS: ACTIVOS · ROI TRACKING',
    description:
      'Orquestamos campañas de adquisición conectadas a páginas de aterrizaje rápidas, lead scoring automático y secuencias personalizadas por WhatsApp y correo electrónico.',
    steps: [
      {
        num: '01',
        title: 'Atracción segmentada',
        desc: 'Meta Ads, Google Ads y contenido orientado a intención real.',
      },
      {
        num: '02',
        title: 'Landing page de alto impacto',
        desc: 'Diseño enfocado en conversión con eventos y analítica precisa.',
      },
      {
        num: '03',
        title: 'Nutrición automática',
        desc: 'Flujos dinámicos en n8n y CRM según el comportamiento del usuario.',
      },
      {
        num: '04',
        title: 'Atribución & optimización',
        desc: 'Dashboards en vivo para escalar las campañas más rentables.',
      },
    ],
  },
  'custom-app': {
    badge: 'INGENIERÍA DE SOFTWARE A MEDIDA',
    kpi: '99.9% uptime cloud',
    hudLabel: 'Núcleo: Apps a la Medida',
    telemetry: 'API REST · WEBHOOKS · CLOUD',
    description:
      'Desarrollamos plataformas SaaS, portales privados, paneles de control e integraciones ERP/CRM hechas exactamente para las reglas y flujos operativos de tu empresa.',
    steps: [
      {
        num: '01',
        title: 'Modelado de procesos',
        desc: 'Mapeamos roles, permisos, reglas de negocio y cuellos de botella.',
      },
      {
        num: '02',
        title: 'Frontend veloz & intuitivo',
        desc: 'Interfaces modernas responsivas pensadas para uso diario sin fricción.',
      },
      {
        num: '03',
        title: 'Backend & APIs conectadas',
        desc: 'Sincronización con pagos, facturación, inventario y bots de IA.',
      },
      {
        num: '04',
        title: 'Despliegue escalable',
        desc: 'Infraestructura segura, respaldos automáticos y evolución continua.',
      },
    ],
  },
};

const PROJECTS_DATA = {
  aurabot: {
    category: 'Bot de IA Omnicanal',
    title: 'AuraBot AI',
    impact: '-72% en tiempo de respuesta · +44% citas agendadas',
    serviceChip: 'Bot de IA',
    challenge:
      'Una empresa de servicios B2B y B2C recibía cientos de mensajes diarios por WhatsApp y web fuera de horario laboral, perdiendo prospectos calientes por demoras en la atención.',
    solution:
      'Implementamos un bot de IA con arquitectura RAG entrenado con su catálogo y políticas comerciales, conectado a WhatsApp Business API, calendario y CRM para calificar leads y agendar citas 24/7.',
    stack: ['WhatsApp Business API', 'OpenAI / Gemini', 'n8n', 'CRM Webhooks', 'Node.js'],
  },
  pulsefunnel: {
    category: 'Marketing & Automatización',
    title: 'PulseFunnel 360',
    impact: '+3.4x leads calificados en 90 días',
    serviceChip: 'Marketing & Automatización',
    challenge:
      'Sus campañas digitales enviaban tráfico a formularios genéricos sin seguimiento inmediato ni trazabilidad entre inversión publicitaria y cierres reales.',
    solution:
      'Diseñamos un ecosistema de landing pages veloces, automatizamos la nutrición multicanal por WhatsApp y correo, y conectamos un tablero de atribución en tiempo real.',
    stack: ['Meta & Google Ads', 'Landing 3D', 'Make / n8n', 'CRM Pipeline', 'GA4 Server-Side'],
  },
  vortexerp: {
    category: 'App Web a la Medida',
    title: 'VortexCloud ERP',
    impact: '18 horas/semana ahorradas en operación administrativa',
    serviceChip: 'App a la Medida',
    challenge:
      'La operación dependía de múltiples hojas de cálculo desconectadas para cotizaciones, órdenes de trabajo, inventario y estatus de clientes.',
    solution:
      'Construimos una aplicación web a la medida con control de roles, generación automática de cotizaciones en PDF, notificaciones por bot y reportes financieros en vivo.',
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'APIs REST'],
  },
  novaweb: {
    category: 'Web Interactiva 3D',
    title: 'NovaWeb 3D',
    impact: '99/100 Performance · +61% tiempo de permanencia',
    serviceChip: 'Aplicación Web',
    challenge:
      'La marca proyectaba una imagen estática que no reflejaba su nivel tecnológico ni diferenciaba su propuesta frente a competidores tradicionales.',
    solution:
      'Creamos una experiencia web moderna con escenas 3D interactivas en Three.js optimizadas para móvil y escritorio, microinteracciones fluidas y cotizador inteligente.',
    stack: ['Three.js', 'GLSL Shaders', 'Vite', 'UI/UX Design', 'SEO Técnico'],
  },
};

function initNavbar() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    const scrollPos = window.scrollY + 140;
    let currentId = '';
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${currentId}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeDrawer = () => {
    if (!toggle || !drawer) return;
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  };

  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });

    mobileLinks.forEach((link) => link.addEventListener('click', closeDrawer));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }
}

function initSpotlightCards() {
  const cards = document.querySelectorAll('.spotlight-card');
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (isTouch) return;

  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

function initAutomationTabs(automationScene) {
  const tabs = document.querySelectorAll('.mode-tab');
  const badgeEl = document.getElementById('mode-badge');
  const kpiEl = document.getElementById('mode-kpi');
  const descEl = document.getElementById('mode-description');
  const stepsEl = document.getElementById('pipeline-steps');
  const hudModeEl = document.getElementById('hud-mode-label');
  const hudTelEl = document.getElementById('hud-telemetry');

  const renderMode = (modeKey) => {
    const data = AUTOMATION_MODES[modeKey];
    if (!data) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.mode === modeKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (badgeEl) badgeEl.textContent = data.badge;
    if (kpiEl) kpiEl.textContent = data.kpi;
    if (descEl) descEl.textContent = data.description;
    if (hudModeEl) hudModeEl.textContent = data.hudLabel;
    if (hudTelEl) hudTelEl.textContent = data.telemetry;

    if (stepsEl) {
      stepsEl.innerHTML = data.steps
        .map(
          (step) => `
          <li class="pipeline-step">
            <span class="step-num">${step.num}</span>
            <div>
              <strong>${step.title}</strong>
              <span>${step.desc}</span>
            </div>
          </li>`
        )
        .join('');
    }

    if (automationScene) {
      automationScene.setMode(modeKey);
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderMode(tab.dataset.mode);
    });
  });
}

function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close');
  const quoteBtn = document.getElementById('modal-quote-btn');
  const categoryEl = document.getElementById('modal-category');
  const titleEl = document.getElementById('modal-title');
  const impactEl = document.getElementById('modal-impact');
  const challengeEl = document.getElementById('modal-challenge');
  const solutionEl = document.getElementById('modal-solution');
  const stackEl = document.getElementById('modal-stack');
  const projectCards = document.querySelectorAll('.project-card');

  let activeServiceChip = null;

  const openModal = (projectId) => {
    const data = PROJECTS_DATA[projectId];
    if (!data || !modal) return;

    activeServiceChip = data.serviceChip;
    if (categoryEl) categoryEl.textContent = data.category;
    if (titleEl) titleEl.textContent = data.title;
    if (impactEl) impactEl.textContent = data.impact;
    if (challengeEl) challengeEl.textContent = data.challenge;
    if (solutionEl) solutionEl.textContent = data.solution;
    if (stackEl) {
      stackEl.innerHTML = data.stack.map((tech) => `<span>${tech}</span>`).join('');
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  projectCards.forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.project));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card.dataset.project);
      }
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  quoteBtn?.addEventListener('click', () => {
    if (activeServiceChip) {
      document.querySelectorAll('.service-chip').forEach((chip) => {
        chip.classList.toggle('is-selected', chip.dataset.service === activeServiceChip);
      });
    }
    closeModal();
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const chips = document.querySelectorAll('.service-chip');
  const errorEl = document.getElementById('form-error');
  const submitBtn = document.getElementById('submit-btn');
  const successBox = document.getElementById('form-success');
  const successSummary = document.getElementById('form-success-summary');
  const whatsappLink = document.getElementById('success-whatsapp-link');
  const emailLink = document.getElementById('success-email-link');
  const resetBtn = document.getElementById('reset-form-btn');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
    });
  });

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    const name = form.querySelector('#contact-name')?.value.trim() || '';
    const company = form.querySelector('#contact-company')?.value.trim() || '';
    const contact = form.querySelector('#contact-email')?.value.trim() || '';
    const message = form.querySelector('#contact-message')?.value.trim() || '';
    const selectedServices = Array.from(document.querySelectorAll('.service-chip.is-selected')).map(
      (c) => c.dataset.service
    );

    if (name.length < 2) {
      showError('Por favor ingresa tu nombre completo.');
      return;
    }
    if (contact.length < 5) {
      showError('Por favor ingresa un correo electrónico o número de WhatsApp válido.');
      return;
    }
    if (message.length < 10) {
      showError('Cuéntanos un poco más sobre lo que deseas construir (mínimo 10 caracteres).');
      return;
    }

    const servicesText =
      selectedServices.length > 0 ? selectedServices.join(', ') : 'Solución integral Codisarte';
    const companyNote = company ? ` para ${company}` : '';

    if (successSummary) {
      successSummary.textContent = `Gracias, ${name}. Preparamos tu solicitud${companyNote} enfocada en: ${servicesText}. Puedes enviarla directo por WhatsApp o correo ahora mismo.`;
    }

    const fullSummary = [
      `Hola Codisarte, quiero cotizar un proyecto:`,
      `Nombre: ${name}`,
      company ? `Empresa: ${company}` : null,
      `Contacto: ${contact}`,
      `Servicios: ${servicesText}`,
      `Detalles: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');

    if (whatsappLink) {
      whatsappLink.href = `https://wa.me/525612514980?text=${encodeURIComponent(fullSummary)}`;
    }
    if (emailLink) {
      emailLink.href = `mailto:contacto@codisarte.com?subject=${encodeURIComponent(
        'Cotización de proyecto - Codisarte'
      )}&body=${encodeURIComponent(fullSummary)}`;
    }

    form.querySelectorAll('.form-group, #submit-btn').forEach((el) => {
      el.hidden = true;
    });
    if (successBox) successBox.hidden = false;
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.form-group, #submit-btn').forEach((el) => {
      el.hidden = false;
    });
    if (successBox) successBox.hidden = true;
  });

  function showError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }
}

function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('has-reveal');

  const revealVisible = () => {
    const thresholdY = window.innerHeight * 1.05;
    elements.forEach((el) => {
      if (el.getBoundingClientRect().top <= thresholdY) {
        el.classList.add('is-visible');
      }
    });
  };

  revealVisible();

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
  );

  elements.forEach((el) => {
    if (!el.classList.contains('is-visible')) {
      observer.observe(el);
    }
  });
}

function boot() {
  initNavbar();
  initSpotlightCards();
  initProjectModal();
  initContactForm();
  initScrollReveal();

  let heroScene = null;
  let automationScene = null;

  try {
    const heroCanvas = document.getElementById('hero-canvas');
    if (heroCanvas) {
      heroScene = new HeroScene(heroCanvas);
    }
  } catch (err) {
    console.warn('[Codisarte] Error inicializando HeroScene:', err);
  }

  try {
    const automationCanvas = document.getElementById('automation-canvas');
    if (automationCanvas) {
      automationScene = new AutomationScene(automationCanvas);
      automationScene.setMode('ai-bot');
    }
  } catch (err) {
    console.warn('[Codisarte] Error inicializando AutomationScene:', err);
  }

  initAutomationTabs(automationScene);

  window.addEventListener('beforeunload', () => {
    heroScene?.dispose();
    automationScene?.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
