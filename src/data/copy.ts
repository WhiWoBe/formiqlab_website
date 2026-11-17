import type { Locale } from "./site";

export const copy = {
  en: {
    nav: [
      { id: "capabilities" as const, label: "Capabilities" },
      { id: "process" as const, label: "Process" },
    ],
    contact: "Contact",
    menu: "Menu",
    menuClose: "Close",
    footer: { home: "Home", imprint: "Imprint", privacy: "Privacy" },
    skip: "Skip to content",
    home: {
      title: "Where ideas take form — FormiqLab",
      description:
        "FormiqLab designs and makes small parts on commission. FDM, resin, CNC, laser, and UV printing, in small batches.",
      headline: "Where ideas take form.",
      sub: "Small parts, designed and made — FDM, resin, CNC, laser, and UV printing, in small batches, on commission.",
      methods: ["FDM", "resin", "CNC", "laser", "UV"],
      blocks: [
        {
          n: "01",
          title: "What you make",
          body: "Small parts, designed for one job and then made. A housing, a fixture, a glass piece with an engraving inside, a short run in plastic or a machined detail.",
        },
        {
          n: "02",
          title: "Who it is for",
          body: "Distributors and practices that need a part which is not a stock item. The conversation is direct. The batch stays small enough to be specific.",
        },
        {
          n: "03",
          title: "How a job starts",
          body: "A sketch, a sample, or a description is enough to begin. Write in through the form. Drawings can follow by email after the first reply.",
        },
      ],
      cta: "Start an inquiry",
    },
    capabilities: {
      title: "Capabilities — FormiqLab",
      description:
        "Design and production of custom small parts using FDM, resin, CNC machining, laser processing, and UV printing.",
      h1: "Capabilities",
      lead:
        "Bring the part, the function, or the problem. We can develop the design, choose a suitable process, produce a prototype, and make a small batch once it works.",
      groups: [
        {
          id: "design",
          process: "design",
          n: "01",
          title: "Design",
          body:
            "A sketch, sample, description, or existing model is enough to start. The result can be a production-ready model, drawing, or geometry adapted to the chosen process.",
        },
        {
          id: "plastic",
          process: "fdm",
          n: "02",
          title: "Plastic parts",
          body:
            "FDM and resin for housings, fixtures, prototypes, and small functional parts where fit and repeatability matter.",
        },
        {
          id: "machining",
          process: "cnc",
          n: "03",
          title: "Machined small parts",
          body:
            "CNC-machined parts in metal and other stock when strength, surface finish, or tighter tolerances are required.",
        },
        {
          id: "laser",
          process: "laser",
          n: "04",
          title: "Laser cutting and engraving",
          body:
            "Cutting, marking, and engraving for parts and flat material, including internal engraving in K9 glass.",
        },
        {
          id: "uv",
          process: "uv",
          n: "05",
          title: "UV printing",
          body:
            "Colour graphics, markings, and identifiers printed directly onto parts and flat pieces in small quantities.",
        },
        {
          id: "batch",
          process: "batch",
          n: "06",
          title: "Small batches",
          body:
            "A prototype first, followed by a small batch after approval. Commission work for practical quantities, not mass production.",
        },
      ],
      equipment:
        "One point of contact from the first sketch to the finished part. The process is selected around the job, and small quantities remain practical.",
      ask: "Tell us about the part you need.",
    },
    process: {
      title: "Process — FormiqLab",
      description:
        "Inquiry, clarify the part, design, prototype, then a small batch. Client work is not published.",
      h1: "Process",
      lead: "Five steps from a note to a short run. You can start from a sketch, a sample, or a description.",
      steps: [
        {
          n: "01",
          title: "Inquiry",
          body: "You write in. A few sentences about the part are enough.",
        },
        {
          n: "02",
          title: "Clarify the part",
          body: "We settle what it has to do, the material, and a rough quantity.",
        },
        {
          n: "03",
          title: "Design",
          body: "The part is drawn. You see the design before anything is made.",
        },
        {
          n: "04",
          title: "Prototype",
          body: "One piece, checked against what we agreed.",
        },
        {
          n: "05",
          title: "Small batch",
          body: "A short run of the part that passed the prototype.",
        },
      ],
      note: "Work for clients is not published. This workshop does not take on mass production, and it does not show a public portfolio of other people’s products.",
      ask: "A sketch or a description is enough to begin.",
    },
    contactPage: {
      title: "Contact — FormiqLab",
      description:
        "Tell FormiqLab what you need. Name, email, the part, a rough quantity, and a message. Sketches follow by email.",
      h1: "Contact",
      lead: "Tell us what you need. Sketches and files stay off this form. Send them by email after the first reply.",
      name: "Name",
      email: "Email",
      need: "What you need",
      quantity: "Rough quantity",
      message: "Message",
      required: "All fields are required.",
      requiredLead:
        "Name, email, what you need, rough quantity, the message, and the privacy acknowledgement are required. For rough quantity, “Not sure” is a valid answer.",
      requiredMark: "required",
      quantityHint: "“Not sure” is a valid answer.",
      after:
        "After you send this, the message is emailed to FormiqLab. A reply goes to the address you enter. Sketches can follow in that exchange.",
      emailAlt: "Or write directly to",
      errSummary: "The inquiry is missing something.",
      errName: "Enter your name.",
      errEmail: "Enter a valid email address.",
      errNeed: "Say what you need.",
      errQuantity: "Enter a rough quantity, or “Not sure”.",
      errMessage: "Enter a message.",
      errPrivacy: "Confirm that you have read the privacy notice.",
      privacyBefore: "I have read the ",
      privacyLink: "privacy policy",
      privacyAfter: ".",
      submit: "Send inquiry",
      honeypot: "Website",
      ok: "Your inquiry is on its way. We reply to the email you gave.",
      err: "The inquiry could not be sent. Write to info@formiqlab.com and it will still arrive.",
    },
    imprint: {
      title: "Imprint — FormiqLab",
      description:
        "Imprint for FormiqLab, Thomas Michaelsen, Haiterbach. The German text is binding.",
    },
    privacy: {
      title: "Privacy — FormiqLab",
      description:
        "Privacy notice for the FormiqLab website: hosting logs and the inquiry form. The German text is binding.",
    },
    missing: {
      title: "Page not found — FormiqLab",
      description: "This page is not on the FormiqLab site.",
    },
  },
  de: {
    nav: [
      { id: "capabilities" as const, label: "Leistungen" },
      { id: "process" as const, label: "Ablauf" },
    ],
    contact: "Kontakt",
    menu: "Menü",
    menuClose: "Schließen",
    footer: { home: "Start", imprint: "Impressum", privacy: "Datenschutz" },
    skip: "Zum Inhalt",
    home: {
      title: "Ideen werden Form — FormiqLab",
      description:
        "FormiqLab entwirft und fertigt kleine Teile im Auftrag. FDM, Resin, CNC, Laser und UV-Druck, in kleinen Serien.",
      headline: "Where ideas take form.",
      sub: "Kleine Teile, entworfen und gefertigt — FDM, Resin, CNC, Laser und UV-Druck, in kleinen Serien, im Auftrag.",
      methods: ["FDM", "Resin", "CNC", "Laser", "UV"],
      blocks: [
        {
          n: "01",
          title: "Was entsteht",
          body: "Kleine Teile, für eine Aufgabe entworfen und dann gefertigt. Ein Gehäuse, eine Aufnahme, ein Glasstück mit einer Gravur im Inneren, eine kurze Serie in Kunststoff oder ein gefrästes Detail.",
        },
        {
          n: "02",
          title: "Für wen",
          body: "Händler und Praxen, die ein Teil brauchen, das es so nicht von der Stange gibt. Das Gespräch läuft direkt. Die Serie bleibt klein genug, um genau zu sein.",
        },
        {
          n: "03",
          title: "Wie ein Auftrag beginnt",
          body: "Eine Skizze, ein Muster oder eine Beschreibung reichen zum Anfang. Schreiben Sie über das Formular. Zeichnungen können nach der ersten Antwort per E-Mail folgen.",
        },
      ],
      cta: "Anfrage starten",
    },
    capabilities: {
      title: "Leistungen — FormiqLab",
      description:
        "Entwicklung und Fertigung individueller Kleinteile mit FDM, Resin, CNC-Bearbeitung, Laser und UV-Druck.",
      h1: "Leistungen",
      lead:
        "Bringen Sie das Teil, die Funktion oder das Problem. Wir entwickeln bei Bedarf den Entwurf, wählen ein geeignetes Verfahren, bauen einen Prototyp und fertigen nach Freigabe eine kleine Serie.",
      groups: [
        {
          id: "design",
          process: "design",
          n: "01",
          title: "Entwurf",
          body:
            "Eine Skizze, ein Muster, eine Beschreibung oder ein vorhandenes Modell reichen zum Start. Daraus entsteht je nach Aufgabe ein fertigungsgerechtes Modell, eine Zeichnung oder angepasste Geometrie.",
        },
        {
          id: "plastic",
          process: "fdm",
          n: "02",
          title: "Kunststoffteile",
          body:
            "FDM und Resin für Gehäuse, Aufnahmen, Prototypen und kleine Funktionsteile, bei denen Passung und Wiederholbarkeit zählen.",
        },
        {
          id: "machining",
          process: "cnc",
          n: "03",
          title: "Gefräste Kleinteile",
          body:
            "CNC-gefräste Teile aus Metall und anderen Halbzeugen, wenn Festigkeit, Oberfläche oder engere Toleranzen gefragt sind.",
        },
        {
          id: "laser",
          process: "laser",
          n: "04",
          title: "Laserschneiden und Gravur",
          body:
            "Schneiden, Beschriften und Gravieren von Teilen und flachem Material, einschließlich Innengravur in K9-Glas.",
        },
        {
          id: "uv",
          process: "uv",
          n: "05",
          title: "UV-Druck",
          body:
            "Farbige Grafiken, Markierungen und Kennzeichnungen direkt auf Bauteilen und flachen Werkstücken in kleinen Stückzahlen.",
        },
        {
          id: "batch",
          process: "batch",
          n: "06",
          title: "Kleine Serien",
          body:
            "Zuerst ein Prototyp, danach eine kleine Serie nach Freigabe. Auftragsfertigung in praktikablen Stückzahlen statt Massenproduktion.",
        },
      ],
      equipment:
        "Ein Ansprechpartner vom ersten Ansatz bis zum fertigen Teil. Das Verfahren richtet sich nach der Aufgabe, und kleine Stückzahlen bleiben praktikabel.",
      ask: "Beschreiben Sie uns das Teil, das Sie brauchen.",
    },
    process: {
      title: "Ablauf — FormiqLab",
      description:
        "Anfrage, das Teil klären, Entwurf, Prototyp, dann eine kleine Serie. Auftragsarbeiten werden nicht veröffentlicht.",
      h1: "Ablauf",
      lead: "Fünf Schritte von einer Notiz zu einer kurzen Serie. Sie können mit einer Skizze, einem Muster oder einer Beschreibung beginnen.",
      steps: [
        {
          n: "01",
          title: "Anfrage",
          body: "Sie schreiben. Ein paar Sätze zum Teil genügen.",
        },
        {
          n: "02",
          title: "Das Teil klären",
          body: "Wir halten fest, was es leisten muss, welches Material, und eine grobe Stückzahl.",
        },
        {
          n: "03",
          title: "Entwurf",
          body: "Das Teil wird gezeichnet. Sie sehen den Entwurf, bevor etwas gefertigt wird.",
        },
        {
          n: "04",
          title: "Prototyp",
          body: "Ein Stück, geprüft an dem, was wir verabredet haben.",
        },
        {
          n: "05",
          title: "Kleine Serie",
          body: "Eine kurze Serie des Teils, das den Prototyp bestanden hat.",
        },
      ],
      note: "Auftragsarbeiten werden nicht veröffentlicht. Diese Werkstatt übernimmt keine Massenfertigung und zeigt kein öffentliches Portfolio fremder Produkte.",
      ask: "Eine Skizze oder eine Beschreibung genügt zum Anfang.",
    },
    contactPage: {
      title: "Kontakt — FormiqLab",
      description:
        "Schreiben Sie FormiqLab, was Sie brauchen. Name, E-Mail, das Teil, eine grobe Stückzahl und eine Nachricht. Skizzen folgen per E-Mail.",
      h1: "Kontakt",
      lead: "Schreiben Sie, was Sie brauchen. Skizzen und Dateien gehören nicht in dieses Formular. Schicken Sie sie nach der ersten Antwort per E-Mail.",
      name: "Name",
      email: "E-Mail",
      need: "Was Sie brauchen",
      quantity: "Grobe Stückzahl",
      message: "Nachricht",
      required: "Alle Felder sind nötig.",
      requiredLead:
        "Name, E-Mail, was Sie brauchen, die grobe Stückzahl, die Nachricht und die Datenschutzbestätigung sind nötig. Bei der Stückzahl ist „Unklar“ eine gültige Angabe.",
      requiredMark: "nötig",
      quantityHint: "„Unklar“ ist eine gültige Angabe.",
      after:
        "Nach dem Senden geht die Nachricht per E-Mail an FormiqLab. Die Antwort geht an die Adresse, die Sie eintragen. Skizzen können in diesem Austausch folgen.",
      emailAlt: "Oder schreiben Sie direkt an",
      errSummary: "Der Anfrage fehlt etwas.",
      errName: "Geben Sie Ihren Namen ein.",
      errEmail: "Geben Sie eine gültige E-Mail-Adresse ein.",
      errNeed: "Schreiben Sie, was Sie brauchen.",
      errQuantity: "Geben Sie eine grobe Stückzahl ein, oder „Unklar“.",
      errMessage: "Schreiben Sie eine Nachricht.",
      errPrivacy: "Bestätigen Sie, dass Sie den Datenschutzhinweis gelesen haben.",
      privacyBefore: "Ich habe die ",
      privacyLink: "Datenschutzerklärung",
      privacyAfter: " gelesen.",
      submit: "Anfrage senden",
      honeypot: "Website",
      ok: "Ihre Anfrage ist unterwegs. Wir antworten an die angegebene E-Mail-Adresse.",
      err: "Die Anfrage konnte nicht gesendet werden. Eine E-Mail an info@formiqlab.com kommt trotzdem an.",
    },
    imprint: {
      title: "Impressum — FormiqLab",
      description:
        "Impressum von FormiqLab, Thomas Michaelsen, Haiterbach. Dieser deutsche Text ist maßgeblich.",
    },
    privacy: {
      title: "Datenschutz — FormiqLab",
      description:
        "Datenschutzhinweise für die Website von FormiqLab: Serverprotokolle und das Anfrageformular. Dieser deutsche Text ist maßgeblich.",
    },
    missing: {
      title: "Seite nicht gefunden — FormiqLab",
      description: "Diese Seite gibt es auf der Website von FormiqLab nicht.",
    },
  },
} as const;

export function metaFor(locale: Locale, id: PageId) {
  const pack = copy[locale];
  if (id === "home") return pack.home;
  if (id === "capabilities") return pack.capabilities;
  if (id === "process") return pack.process;
  if (id === "contact") return pack.contactPage;
  if (id === "imprint") return pack.imprint;
  if (id === "privacy") return pack.privacy;
  return pack.missing;
}
