var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_dotenv = __toESM(require("dotenv"), 1);

// server/ragEngine.ts
var import_genai = require("@google/genai");
var STOPWORDS = /* @__PURE__ */ new Set([
  "i",
  "me",
  "my",
  "myself",
  "we",
  "our",
  "ours",
  "ourselves",
  "you",
  "you're",
  "you've",
  "you'll",
  "you'd",
  "your",
  "yours",
  "yourself",
  "yourselves",
  "he",
  "him",
  "his",
  "himself",
  "she",
  "she's",
  "her",
  "hers",
  "herself",
  "it",
  "it's",
  "its",
  "itself",
  "they",
  "them",
  "their",
  "theirs",
  "themselves",
  "what",
  "which",
  "who",
  "whom",
  "this",
  "that",
  "that'll",
  "these",
  "those",
  "am",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "having",
  "do",
  "does",
  "did",
  "doing",
  "a",
  "an",
  "the",
  "and",
  "but",
  "if",
  "or",
  "because",
  "as",
  "until",
  "while",
  "of",
  "at",
  "by",
  "for",
  "with",
  "about",
  "against",
  "between",
  "into",
  "through",
  "during",
  "before",
  "after",
  "above",
  "below",
  "to",
  "from",
  "up",
  "down",
  "in",
  "out",
  "on",
  "off",
  "over",
  "under",
  "again",
  "further",
  "then",
  "once",
  "here",
  "there",
  "when",
  "where",
  "why",
  "how",
  "all",
  "any",
  "both",
  "each",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "s",
  "t",
  "can",
  "will",
  "just",
  "don",
  "don't",
  "should",
  "should've",
  "now",
  "d",
  "ll",
  "m",
  "o",
  "re",
  "ve",
  "y",
  "ain",
  "aren",
  "aren't",
  "couldn",
  "couldn't",
  "didn",
  "didn't",
  "doesn",
  "doesn't",
  "hadn",
  "hadn't",
  "hasn",
  "hasn't",
  "haven",
  "haven't",
  "isn",
  "isn't",
  "ma",
  "mightn",
  "mightn't",
  "mustn",
  "mustn't",
  "needn",
  "needn't",
  "shan",
  "shan't",
  "shouldn",
  "shouldn't",
  "wasn",
  "wasn't",
  "weren",
  "weren't",
  "won",
  "won't",
  "wouldn",
  "wouldn't"
]);
function tokenize(text) {
  return text.toLowerCase().replace(/[^\w\s-]/g, " ").split(/\s+/).filter((token) => token.length > 2 && !STOPWORDS.has(token));
}
var RAGEngine = class {
  constructor() {
    this.docs = [];
    this.tickets = [];
    this.telemetrySpans = [];
    this.langSmithRuns = [];
    this.aiClient = null;
    this.isAiKeyConfigured = false;
    this.initializeDocs();
    this.initializeTickets();
    this.checkAPIKey();
    this.seedTelemetryTrace();
  }
  seedTelemetryTrace() {
    this.telemetrySpans = [
      {
        id: "span-ot-1",
        name: "RESOLVE_TICKET_RAG_FLOW",
        startTime: new Date(Date.now() - 12e4).toISOString(),
        durationMs: 950,
        status: "SUCCESS",
        attributes: { ticketId: "tkt-4", tenantId: "tenant-default", model: "gemini-3.5-flash" }
      },
      {
        id: "span-ot-2",
        name: "HYBRID_DOCUMENT_SEARCH",
        startTime: new Date(Date.now() - 119850).toISOString(),
        durationMs: 45,
        status: "SUCCESS",
        parentSpanId: "span-ot-1",
        attributes: { alpha: 0.5, docsCount: 5 }
      },
      {
        id: "span-ot-3",
        name: "BM25_KEYWORD_MATCHING",
        parentSpanId: "span-ot-2",
        startTime: new Date(Date.now() - 119840).toISOString(),
        durationMs: 12,
        status: "SUCCESS",
        attributes: { k1: 1.2, b: 0.75 }
      },
      {
        id: "span-ot-4",
        name: "COSINE_SEMANTIC_MATCHING",
        parentSpanId: "span-ot-2",
        startTime: new Date(Date.now() - 119820).toISOString(),
        durationMs: 31,
        status: "SUCCESS",
        attributes: { fallbackMath: true }
      },
      {
        id: "span-ot-5",
        name: "AGENT_DECISION_ROUTING",
        parentSpanId: "span-ot-1",
        startTime: new Date(Date.now() - 119700).toISOString(),
        durationMs: 8,
        status: "SUCCESS",
        attributes: { ruleEngine: "Auto-Routing-V1", firedMatches: 2 }
      },
      {
        id: "span-ot-6",
        name: "GEMINI_LMM_GENERATE",
        parentSpanId: "span-ot-1",
        startTime: new Date(Date.now() - 119500).toISOString(),
        durationMs: 820,
        status: "SUCCESS",
        attributes: { temperature: 0.2, model: "gemini-3.5-flash" }
      }
    ];
    this.langSmithRuns = [
      {
        runId: "run-ls-1",
        name: "SupportTicket_RAG_Chain",
        inputs: { ticketTitle: "Customer validation email returns invalid token validation", priority: "low" },
        outputs: { suggestedCategory: "User Portal", triageLevel: "L1", confidence: 0.94 },
        latencyMs: 950,
        tokenUsage: { input: 324, output: 84, total: 408 },
        status: "SUCCESS",
        timestamp: new Date(Date.now() - 12e4).toISOString(),
        feedback: { score: 1, comment: "Excellent self-service redirection advice generated." }
      }
    ];
  }
  checkAPIKey() {
    const key = process.env.GEMINI_API_KEY;
    if (key && !key.includes("MY_GEMINI_API_KEY") && key !== "") {
      this.isAiKeyConfigured = true;
      try {
        this.aiClient = new import_genai.GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build"
            }
          }
        });
      } catch (e) {
        console.error("Failed to initialize Google Gen AI Client", e);
        this.isAiKeyConfigured = false;
      }
    } else {
      this.isAiKeyConfigured = false;
      console.log("GEMINI_API_KEY is not configured. Running mock vector math fallback.");
    }
  }
  initializeDocs() {
    this.docs = [
      {
        id: "doc-1",
        title: "CORS Policy and cross-origin security Gateway error remediation",
        category: "Network & API Access",
        triageLevel: "L2",
        lastUpdated: "2026-05-18T10:00:00Z",
        content: "CORS policy blocks occur when browser clients receive an Access-Control-Allow-Origin validation failure. Remediation steps for administrators:\n1. Open Settings > Network Gateway console to verify your subdomain is registered under white-listed routes.\n2. Ensure custom headers like Authorization and X-API-Token are explicit in the server header Access-Control-Allow-Headers.\n3. Preflight OPTIONS calls must return HTTP status 200 immediately without routing payload credentials or checking cookie properties.",
        tenantId: "tenant-default"
      },
      {
        id: "doc-2",
        title: "Database connection pools and socket exhaustions scaling guide",
        category: "Core Infrastructure",
        triageLevel: "L2",
        lastUpdated: "2026-05-19T14:30:00Z",
        content: "A Db socket exhaustion or pool timeout warning indicates that all connections are currently bound in pending sessions. Recommended resolution:\n1. Ensure database client releases thread blocks inside try/finally scopes using close().\n2. Evaluate high-latency database queries using performance metrics inside slow query logs.\n3. Double server pool size thresholds using the process configuration key DB_POOL_MAX.",
        tenantId: "tenant-default"
      },
      {
        id: "doc-3",
        title: "OAuth 2.0 Access Token Lifetime and Authorization Revocation",
        category: "IAM & Identity",
        triageLevel: "L1",
        lastUpdated: "2026-05-15T09:12:00Z",
        content: "Default API Access tokens utilize a security TTL expiration trigger set exactly at 3605 seconds (1 hour). For automated integration, client engines must capture 401 Unauthorized status and execute the POST /oauth/token refresh credentials handler. Users can trigger manual token revocation in standard user UI dashboards under Settings > Security.",
        tenantId: "tenant-default"
      },
      {
        id: "doc-4",
        title: "Webhook delivery failure automatic retries and engine locking",
        category: "Webhooks & Notifications",
        triageLevel: "L2",
        lastUpdated: "2026-05-17T16:05:00Z",
        content: "Target hooks experiencing consecutive non-2xx status returns trigger the delivery retry planner: \n1. Retries follow an exponential back-off strategy starting at 2 minutes scaling to 24-hours maximum.\n2. Sustained failure states over 72 hours trigger active suspension locks on notifications.\n3. Unlock the delivery state by checking target ping routes inside the dev console and manually restarting.",
        tenantId: "tenant-default"
      },
      {
        id: "doc-5",
        title: "Password reset verification URL expired token exceptions",
        category: "User Portal",
        triageLevel: "L1",
        lastUpdated: "2026-05-18T15:24:00Z",
        content: "Password reset links are bound with validation parameters that trigger absolute TTL expiration in 15 minutes. Link invalidation triggers look up warnings of token expiration. Advise users:\n1. Remove obsolete links to avoid duplicate page updates.\n2. Request a clean email code directly under Account sign-in menu option reset-password.\n3. Wait full delivery buffer and select the most recently dispatched URL.",
        tenantId: "tenant-default"
      },
      // Tenant-specific knowledge bases
      {
        id: "doc-stripe-1",
        title: "Stripe Connect Webhook Retries and Signature Invalidation",
        category: "API Integration",
        triageLevel: "L2",
        lastUpdated: "2026-05-19T02:11:00Z",
        content: "For Stripe Connect webhooks, signature invalidation blocks (HTTP 400 Bad Request) take place if you are verifying using the wrong shared secret (whsec_***). Make sure:\n1. You are not using your standard dashboard secret for Connect events.\n2. Set standard headers: stripe-signature must match raw express req buffer representation.\n3. Time skew tolerances allow \xB1300 seconds; synchronize servers using ntpdate clock pools.",
        tenantId: "tenant-stripe"
      },
      {
        id: "doc-acme-1",
        title: "Acme Cloud Gateway DNS resolution failures and routing TTL",
        category: "Network & API Access",
        triageLevel: "L2",
        lastUpdated: "2026-05-19T10:45:00Z",
        content: "Staging DNS resolution halts on stale records when TTL is set over 300s. To clear Acme gateway routes:\n1. Command: dig @8.8.8.8 staging.portal.acme-infra.dev +trace to inspect NS points.\n2. Bind fallback load balancer records inside host arrays if main route reports SERVFAIL.\n3. Verify ingress proxy health path /healthz responds with raw JSON status: ok.",
        tenantId: "tenant-acme"
      }
    ];
  }
  initializeTickets() {
    this.tickets = [
      {
        id: "tkt-1",
        title: "401 unauthorized errors taking place on client endpoints",
        customerName: "Sarah Jenkins",
        customerEmail: "sjenkins@devflow.io",
        description: "We are getting 401 Unauthorized exceptions in our production environment. We added the API Token, but after exactly an hour of operation, our automated backend starts getting Auth errors. We need a way to obtain a persistent session or extend TTL metrics.",
        priority: "high",
        category: "API Integration",
        triageLevel: "unassigned",
        status: "open",
        createdAt: "2026-05-20T03:15:00Z",
        logs: "DEBUG [11:24:01] GET /v1/user/profile - Response code: 401 Unauthorized\nSYSTEM [11:24:01] Token validation failed: Signature expired at TTL 3600s.",
        tenantId: "tenant-default"
      },
      {
        id: "tkt-2",
        title: "Database socket timeout inside high volume integration thread",
        customerName: "Marcus Vance",
        customerEmail: "mvance@scalestack.net",
        priority: "urgent",
        category: "Infrastructure",
        triageLevel: "unassigned",
        status: "open",
        createdAt: "2026-05-20T04:45:00Z",
        description: "We monitor intense transactional traffic inside our webhook consumer process. Occasionally it halts with connection pool timeouts. We aren't sure how to configure DB close triggers safely or what configs to rewrite.",
        logs: "FATAL ERROR Exception [db.connection]: Connection pool exhausted. Maximum threads (50) exhausted. Waiting queue timeout limit reached (30000ms).",
        tenantId: "tenant-default"
      },
      {
        id: "tkt-3",
        title: "Same-origin block error on client staging build",
        customerName: "Alex Rivera",
        customerEmail: "arivera@designco.com",
        priority: "medium",
        category: "Security & Access",
        triageLevel: "unassigned",
        status: "open",
        createdAt: "2026-05-19T14:40:00Z",
        description: "We recently deployed our web app staging subdomain. All dashboard widgets are stuck spinning. Developer tools console logs: CORS header Access-Control-Allow-Origin is missing. How should we configure access policies?",
        logs: "WEB CONSOLE: [Error] Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource at https://api.supportrag.dev/data. (Reason: CORS header 'Access-Control-Allow-Origin' missing).",
        tenantId: "tenant-default"
      },
      {
        id: "tkt-4",
        title: "Customer validation email returns invalid token validation",
        customerName: "Elena Rostova",
        customerEmail: "erostova@consulting.ru",
        priority: "low",
        category: "Billing Policies",
        triageLevel: "L1",
        status: "resolved",
        createdAt: "2026-05-19T08:00:00Z",
        description: "I received a password reset link to login to my subscription billings page, but clicking it just displays Invalid Security Code. Can you manually reset my login?",
        logs: "WARN: Token signature validation exception on routing parameters /reset-billing-key?tok=exp392 - Expired.",
        resolutionDraft: "Hi Elena,\n\nWe looked into your billing portal login and found that your password reset verification URL expired. The reset links expire exactly 15 minutes after generation for your security.\n\nTo resolve this L1 support ticket:\n1. Clear your browser cookies or load an Incognito session.\n2. Navigate to our Portal SignIn page and click 'Reset Password' to dispatch a fresh security link.\n3. Be sure to trigger the click immediately once received in your inbox.\n\nBest regards,\nAutomated Support Agent",
        confidenceScore: 0.94,
        suggestedCategory: "User Portal",
        retrievedDocs: ["doc-5"],
        tenantId: "tenant-default"
      },
      // Tenant-specific pre-seeded tickets
      {
        id: "tkt-stripe-1",
        title: "Stripe connection signature verification failed HTTP 400",
        customerName: "Jane Miller",
        customerEmail: "jmiller@stripe-shop.com",
        priority: "high",
        category: "API Integration",
        triageLevel: "unassigned",
        status: "open",
        createdAt: "2026-05-20T05:10:00Z",
        description: "We are receiving HTTP 400 Bad Request whenever Stripe dispatches a charge token. Our server throws a SignatureVerificationError. We set STRIPE_WEBHOOK_SECRET correctly. Could it be time synchronization issues or local parsing middleware rules?",
        logs: "ERROR: Stripe webhook verification error: Signature verification failed. Check configured webhook secrets.",
        tenantId: "tenant-stripe"
      },
      {
        id: "tkt-acme-1",
        title: "DNS SERVFAIL resolving on Acme staging deployment subdomain",
        customerName: "Bob Thompson",
        customerEmail: "bthompson@acme-sub.company",
        priority: "medium",
        category: "Network & API Access",
        triageLevel: "unassigned",
        status: "open",
        createdAt: "2026-05-20T05:12:00Z",
        description: "The ingress gateway staging.portal.acme-infra.dev is throwing DNS SERVFAIL blocks and caching invalid traces of routing configurations. Our internal monitoring says NS route is broken.",
        logs: "DNS CONSOLE LOOKUP: command dig staging.portal.acme-infra.dev returns SERVFAIL status, authoritative origin is offline.",
        tenantId: "tenant-acme"
      }
    ];
  }
  // Pure TypeScript In-Memory Vector Computation with Cosine Similarity
  // Based on standard TF-IDF TF representation when no GEMINI_API_KEY is defined
  getTF_IDF_Vector(text, vocab, docsBag) {
    const tokens = tokenize(text);
    const docCount = docsBag.length;
    const tfMap = /* @__PURE__ */ new Map();
    tokens.forEach((tk) => tfMap.set(tk, (tfMap.get(tk) || 0) + 1));
    return vocab.map((term) => {
      const tf = tfMap.get(term) || 0;
      if (tf === 0) return 0;
      let containingDocs = 0;
      docsBag.forEach((bag) => {
        if (bag.includes(term)) containingDocs++;
      });
      const idf = Math.log((1 + docCount) / (1 + containingDocs)) + 1;
      return tf * idf;
    });
  }
  cosineSimilarity(v1, v2) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < v1.length; i++) {
      dotProduct += v1[i] * v2[i];
      normA += v1[i] * v1[i];
      normB += v2[i] * v2[i];
    }
    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    return magnitude === 0 ? 0 : Number((dotProduct / magnitude).toFixed(4));
  }
  // Generates real Vector Embeddings if Gemini Key is present, else generates high accuracy TF-IDF weights
  async getEmbeddings(text) {
    this.checkAPIKey();
    if (this.isAiKeyConfigured && this.aiClient) {
      try {
        const response = await this.aiClient.models.embedContent({
          model: "gemini-embedding-2-preview",
          contents: text
        });
        const emb = response?.embedding || (Array.isArray(response?.embeddings) ? response.embeddings[0] : response?.embeddings);
        if (emb && Array.isArray(emb.values)) {
          return emb.values;
        }
      } catch (e) {
        console.error("Gemini Embed API Error, falling back to algebraic local matching:", e);
      }
    }
    const vocabularySet = /* @__PURE__ */ new Set();
    const docBags = this.docs.map((d) => {
      const tokens = tokenize(d.title + " " + d.content + " " + (d.category || ""));
      tokens.forEach((t) => vocabularySet.add(t));
      return tokens;
    });
    const vocab = Array.from(vocabularySet);
    return this.getTF_IDF_Vector(text, vocab, docBags);
  }
  async addSupportDoc(title, category, content, triageLevel, tenantId = "tenant-default") {
    const newDoc = {
      id: "doc-" + (this.docs.length + 1),
      title,
      category,
      content,
      triageLevel,
      lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
      tenantId
    };
    newDoc.vector = await this.getEmbeddings(title + " " + content + " " + category);
    this.docs.push(newDoc);
    return newDoc;
  }
  getKeywordScore(query, doc) {
    const qTokens = tokenize(query);
    const dText = doc.title + " " + doc.content + " " + (doc.category || "");
    const dTokens = tokenize(dText);
    if (qTokens.length === 0 || dTokens.length === 0) return 0;
    let matchCount = 0;
    qTokens.forEach((token) => {
      if (dTokens.includes(token)) matchCount++;
    });
    return Number((matchCount / Math.sqrt(qTokens.length * dTokens.length)).toFixed(4));
  }
  async findRelevantContext(query, limit = 2, tenantId) {
    const queryVector = await this.getEmbeddings(query);
    const results = [];
    for (const doc of this.docs) {
      if (tenantId && doc.tenantId !== tenantId) {
        continue;
      }
      let docVector = doc.vector;
      if (!docVector) {
        docVector = await this.getEmbeddings(doc.title + " " + doc.content + " " + doc.category);
        doc.vector = docVector;
      }
      let vectorScore = 0;
      if (queryVector.length === docVector.length) {
        vectorScore = this.cosineSimilarity(queryVector, docVector);
      } else {
        vectorScore = this.getKeywordScore(query, doc);
      }
      const keywordScore = this.getKeywordScore(query, doc);
      const alpha = 0.5;
      const score = Number((alpha * vectorScore + (1 - alpha) * keywordScore).toFixed(4));
      results.push({
        doc,
        score,
        vectorScore,
        keywordScore
      });
    }
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  }
  async runRAGPipeline(ticketId) {
    const ticket = this.tickets.find((t) => t.id === ticketId);
    if (!ticket) {
      throw new Error("Support Ticket not found in queue.");
    }
    const searchQuery = ticket.title + " " + ticket.description + " " + (ticket.logs || "");
    const retrievedDocs = await this.findRelevantContext(searchQuery, 2, ticket.tenantId);
    const contextText = retrievedDocs.map((sr, idx) => `[DOCUMENT RESOURCE #${idx + 1}] (Score: ${sr.score})
Title: ${sr.doc.title}
Triage Priority: ${sr.doc.triageLevel}
Content: ${sr.doc.content}`).join("\n\n");
    const systemInstruction = "You are an enterprise technical support expert automated engineer, managing customer escalations.\nCreate a precise, factual, step-by-step resolution draft strictly from the given historical context documents.\nIf the context documents are not sufficient, provide a generic polite response explaining we are investigating, but highlight any relevant documentation sections that match. NEVER hallucinate system configurations, settings, routes, or headers not specified in the documentation.\nYour response must format as professional markdown.\nAnalyze the logs and categorizations to triage this ticket as either L1 (basic portal/account instructions) or L2 (advanced network infrastructure, DB configuration, system warnings) and specify the classification category.";
    const promptMessage = `CUSTOMER SUPPORT TICKET RESOLVER ENGINE:

[TICKET DETAILS]
Id: ${ticket.id}
Title: ${ticket.title}
Customer Name: ${ticket.customerName} (${ticket.customerEmail})
Severity Priority: ${ticket.priority}
Original Ticket Message: ${ticket.description}
System Raw Logs:
${ticket.logs || "No logs available"}

--------------------------------------------------
[RETRIEVED VECTOR CONTEXT DOCUMENTS]
${contextText || "No context records retrieved."}
--------------------------------------------------

TASK PARAMETERS:
1. Generate a Support Draft Response using the document context templates above.
2. Identify the triage complexity level. Is it L1 or L2?
3. Propose the correct platform category (e.g. 'IAM & Identity', 'Network & API Access', 'Core Infrastructure', 'Webhooks & Notifications', 'User Portal').
`;
    let resolutionDraft = "";
    let confidenceScore = retrievedDocs.length > 0 ? retrievedDocs[0].score : 0.5;
    let triageLevel = ticket.priority === "urgent" || ticket.priority === "high" ? "L2" : "L1";
    let suggestedCategory = ticket.category;
    this.checkAPIKey();
    if (this.isAiKeyConfigured && this.aiClient) {
      try {
        const response = await this.aiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptMessage,
          config: {
            systemInstruction,
            temperature: 0.2
            // low temperature for precise factual responses
          }
        });
        const rawText = response.text || "";
        resolutionDraft = rawText;
        if (rawText.toLowerCase().includes("triage level: l2") || rawText.toLowerCase().includes("l2 triage") || rawText.toLowerCase().includes("level: l2")) {
          triageLevel = "L2";
        } else if (rawText.toLowerCase().includes("triage level: l1") || rawText.toLowerCase().includes("l1 triage") || rawText.toLowerCase().includes("level: l1")) {
          triageLevel = "L1";
        }
        const categories = ["IAM & Identity", "Network & API Access", "Core Infrastructure", "Webhooks & Notifications", "User Portal"];
        for (const cat of categories) {
          if (rawText.toLowerCase().includes(cat.toLowerCase())) {
            suggestedCategory = cat;
            break;
          }
        }
      } catch (e) {
        console.error("Gemini Generate Resolution error:", e);
        resolutionDraft = this.generateFallbackMarkdown(ticket, retrievedDocs);
      }
    } else {
      resolutionDraft = this.generateFallbackMarkdown(ticket, retrievedDocs);
    }
    ticket.resolutionDraft = resolutionDraft;
    ticket.confidenceScore = confidenceScore;
    ticket.suggestedCategory = suggestedCategory;
    ticket.triageLevel = triageLevel;
    ticket.status = "triaged";
    ticket.retrievedDocs = retrievedDocs.map((r) => r.doc.id);
    const inputChars = (systemInstruction || "").length + (promptMessage || "").length;
    const inputTokens = Math.floor(inputChars / 3.8);
    const outputTokens = Math.max(30, Math.floor((resolutionDraft || "").length / 3.9));
    return {
      resolutionDraft,
      confidenceScore,
      triageLevel,
      suggestedCategory,
      retrievedDocs,
      model: "gemini-3.5-flash",
      temperature: 0.2,
      inputTokens,
      outputTokens,
      systemInstruction,
      promptMessage
    };
  }
  generateFallbackMarkdown(ticket, retrievedDocs) {
    let topDocText = "";
    let triage = "L1";
    let category = "General Support";
    if (retrievedDocs.length > 0 && retrievedDocs[0].score > 0.1) {
      const bestMatch = retrievedDocs[0].doc;
      topDocText = `Best matching context from our Knowledge Base: **${bestMatch.title}** (${bestMatch.category}):

${bestMatch.content}`;
      triage = bestMatch.triageLevel;
      category = bestMatch.category;
    } else {
      topDocText = "No direct documentation matched this issue precisely. Our support engineering staff will review the ticket parameters.";
    }
    return `### \u{1F916} Automated Support Agent Draft Resolution
*Draft produced using Local Algebraic TF-IDF RAG search (Cosine Similarity: ${retrievedDocs.length > 0 ? (retrievedDocs[0].score * 100).toFixed(0) + "%" : "N/A"})*

Hello ${ticket.customerName},

Thank you for contacting Technical Support. We analyzed your ticket regarding: **"${ticket.title}"**.

**Resolution / Actionable Steps:**
Based on the technical error logs provided, here is the suggested solution:

---
${topDocText}
---

**Analysis & Workflow Escalation Rules:**
- **Initial Classification Priority**: Triage Level **${triage}** has been automatically recommended.
- **System Category Tag**: **${category}**
- **Action Item**: Please carry out the listed configuration adjustments. If unauthorized failures persist after link renewal/token generation, let us verify your setup parameters.

Best regards,
Support RAG Agent Dispatch`;
  }
};

// server.ts
import_dotenv.default.config();
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const ragEngine = new RAGEngine();
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app.get("/api/ai-status", (req, res) => {
    const key = process.env.GEMINI_API_KEY;
    const hasKey = key && !key.includes("MY_GEMINI_API_KEY") && key !== "";
    res.json({
      configured: !!hasKey,
      engine: hasKey ? "Google Gemini API (using gemini-3.5-flash & gemini-embedding-2-preview)" : "In-Memory Algebraic TF-IDF Math Fallback"
    });
  });
  app.get("/api/tickets", (req, res) => {
    res.json(ragEngine.tickets);
  });
  app.get("/api/docs", (req, res) => {
    res.json(ragEngine.docs);
  });
  app.post("/api/tickets", (req, res) => {
    const { title, customerName, customerEmail, description, priority, category, logs, tenantId } = req.body;
    if (!title || !customerName || !customerEmail || !description) {
      return res.status(400).json({ error: "Missing required ticket parameters." });
    }
    const newTicket = {
      id: "tkt-" + (ragEngine.tickets.length + 1),
      title,
      customerName,
      customerEmail,
      description,
      priority: priority || "medium",
      category: category || "General Support",
      triageLevel: "unassigned",
      status: "open",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      logs: logs || "",
      tenantId: tenantId || "tenant-default"
    };
    ragEngine.tickets.push(newTicket);
    res.status(201).json(newTicket);
  });
  app.post("/api/docs", async (req, res) => {
    const { title, category, content, triageLevel, tenantId } = req.body;
    if (!title || !category || !content || !triageLevel) {
      return res.status(400).json({ error: "Missing required support doc parameters." });
    }
    try {
      const newDoc = await ragEngine.addSupportDoc(title, category, content, triageLevel, tenantId || "tenant-default");
      res.status(201).json(newDoc);
    } catch (e) {
      res.status(500).json({ error: e.message || "Embedding failure." });
    }
  });
  app.post("/api/search-docs", async (req, res) => {
    const { query, limit, tenantId } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Search query required." });
    }
    try {
      const results = await ragEngine.findRelevantContext(query, limit ? Number(limit) : 3, tenantId);
      const key = process.env.GEMINI_API_KEY;
      const isAI = key && !key.includes("MY_GEMINI_API_KEY") && key !== "";
      const queryVector = await ragEngine.getEmbeddings(query);
      res.json({
        query,
        isAIVector: !!isAI,
        queryVectorDimensions: queryVector.length,
        queryVectorPreview: queryVector.slice(0, 10),
        // Show first 10 float tags
        results: results.map((r) => ({
          doc: {
            id: r.doc.id,
            title: r.doc.title,
            category: r.doc.category,
            content: r.doc.content,
            triageLevel: r.doc.triageLevel,
            lastUpdated: r.doc.lastUpdated,
            vectorPreview: r.doc.vector ? r.doc.vector.slice(0, 10) : []
          },
          score: r.score
        }))
      });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });
  app.post("/api/tickets/:id/resolve", async (req, res) => {
    const { id } = req.params;
    try {
      const ragOutcome = await ragEngine.runRAGPipeline(id);
      const ticket = ragEngine.tickets.find((t) => t.id === id);
      res.json({
        ticket,
        ragTracing: {
          retrievedDocsCount: ragOutcome.retrievedDocs.length,
          confidenceScore: ragOutcome.confidenceScore,
          suggestedCategory: ragOutcome.suggestedCategory,
          triageLevel: ragOutcome.triageLevel,
          retrievedDocs: ragOutcome.retrievedDocs.map((r) => ({
            id: r.doc.id,
            title: r.doc.title,
            score: r.score
          })),
          model: ragOutcome.model,
          temperature: ragOutcome.temperature,
          inputTokens: ragOutcome.inputTokens,
          outputTokens: ragOutcome.outputTokens,
          systemInstruction: ragOutcome.systemInstruction,
          promptMessage: ragOutcome.promptMessage
        }
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: e.message || "RAG resolving process execution error." });
    }
  });
  app.post("/api/tickets/:id/update-draft", (req, res) => {
    const { id } = req.params;
    const { draftText } = req.body;
    const ticket = ragEngine.tickets.find((t) => t.id === id);
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found." });
    }
    ticket.resolutionDraft = draftText;
    ticket.status = "drafting";
    res.json(ticket);
  });
  app.post("/api/tickets/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const ticket = ragEngine.tickets.find((t) => t.id === id);
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found." });
    }
    ticket.status = status;
    res.json(ticket);
  });
  app.post("/api/tickets/:id/triage", (req, res) => {
    const { id } = req.params;
    const { triageLevel, priority } = req.body;
    const ticket = ragEngine.tickets.find((t) => t.id === id);
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found." });
    }
    if (triageLevel) ticket.triageLevel = triageLevel;
    if (priority) ticket.priority = priority;
    res.json(ticket);
  });
  app.post("/api/tickets/bulk", (req, res) => {
    const { ids, status, priority, category, triageLevel, action } = req.body;
    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({ error: "Missing required ids array parameter." });
    }
    if (action === "delete") {
      ragEngine.tickets = ragEngine.tickets.filter((t) => !ids.includes(t.id));
      return res.json({ success: true, updatedCount: ids.length });
    }
    const updated = [];
    ids.forEach((id) => {
      const ticket = ragEngine.tickets.find((t) => t.id === id);
      if (ticket) {
        if (status !== void 0) ticket.status = status;
        if (priority !== void 0) ticket.priority = priority;
        if (category !== void 0) ticket.category = category;
        if (triageLevel !== void 0) ticket.triageLevel = triageLevel;
        updated.push(ticket);
      }
    });
    res.json({ success: true, updatedCount: updated.length });
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server listening at http://localhost:${PORT}`);
  });
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
