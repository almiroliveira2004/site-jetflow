document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initScrollReveal();
  initWhatsAppMask();
  initContactForm();
  updateFooterYear();
});

function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (!toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  elements.forEach((el) => observer.observe(el));
}

function initWhatsAppMask() {
  const input = document.getElementById("whatsapp");
  if (!input) return;

  input.addEventListener("input", (event) => {
    let digits = event.target.value.replace(/\D/g, "").slice(0, 11);

    if (digits.length > 6) {
      digits = digits.replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
    } else if (digits.length > 2) {
      digits = digits.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
    } else if (digits.length > 0) {
      digits = digits.replace(/^(\d{0,2})/, "($1");
    }

    event.target.value = digits;
  });
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const feedback = document.getElementById("formFeedback");
  if (!form || !submitBtn || !feedback) return;

  const setFeedback = (message, type) => {
    feedback.textContent = message;
    feedback.classList.remove("is-success", "is-error");
    if (type) {
      feedback.classList.add(type);
    }
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFeedback("", "");

    if (!form.checkValidity()) {
      form.reportValidity();
      setFeedback("Preencha todos os campos obrigatórios corretamente.", "is-error");
      return;
    }

    const endpoint = (form.getAttribute("action") || "").trim();
    if (!endpoint) {
      setFeedback(
        "Formulário validado! Configure o endpoint do Formspree no atributo action do <form> para ativar o envio.",
        "is-error"
      );
      return;
    }

    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando...";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: {
          Accept: "application/json",
        },
      });

      if (response.ok) {
        form.reset();
        setFeedback(
          "Solicitação enviada com sucesso! Nossa equipe entrará em contato em breve.",
          "is-success"
        );
      } else {
        const data = await response.json().catch(() => null);
        const errorMessage =
          data && Array.isArray(data.errors)
            ? data.errors.map((err) => err.message).join(", ")
            : "Não foi possível enviar sua solicitação. Tente novamente.";
        setFeedback(errorMessage, "is-error");
      }
    } catch {
      setFeedback(
        "Erro de conexão ao enviar o formulário. Verifique sua internet e tente novamente.",
        "is-error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

function updateFooterYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
