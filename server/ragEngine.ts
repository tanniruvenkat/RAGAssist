/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { SupportTicket, SupportDoc, SearchResult, RAGResponse, TriageLevel, TelemetrySpan, LangSmithRun } from "../src/types.ts";

// Helper for stopwords in TF-IDF
const STOPWORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've", "you'll", "you'd",
  'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', "she's", 'her', 'hers',
  'herself', 'it', "it's", 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
  'who', 'whom', 'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but',
  'if', 'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against',
  'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down',
  'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just',
  'don', "don't", 'should', "should've", 'now', 'd', 'll', 'm', 'o', 're', 've', 'y', 'ain', 'aren',
  "aren't", 'couldn', "couldn't", 'didn', "didn't", 'doesn', "doesn't", 'hadn', "hadn't", 'hasn', "hasn't",
  'haven', "haven't", 'isn', "isn't", 'ma', 'mightn', "mightn't", 'mustn', "mustn't", 'needn', "needn't",
  'shan', "shan't", 'shouldn', "shouldn't", 'wasn', "wasn't", 'weren', "weren't", 'won', "won't", 'wouldn',
  "wouldn't"
]);

// Clear non-alphabetic, lowercase and tokenize text
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 2 && !STOPWORDS.has(token));
}

export class RAGEngine {
  public docs: SupportDoc[] = [];
  public tickets: SupportTicket[] = [];
  public telemetrySpans: TelemetrySpan[] = [];
  public langSmithRuns: LangSmithRun[] = [];
  private aiClient: GoogleGenAI | null = null;
  private isAiKeyConfigured = false;

  constructor() {
    this.initializeDocs();
    this.initializeTickets();
    this.checkAPIKey();
    this.seedTelemetryTrace();
  }

  private seedTelemetryTrace() {
    this.telemetrySpans = [
      {
        id: "span-ot-1",
        name: "RESOLVE_TICKET_RAG_FLOW",
        startTime: new Date(Date.now() - 120000).toISOString(),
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
        timestamp: new Date(Date.now() - 120000).toISOString(),
        feedback: { score: 1.0, comment: "Excellent self-service redirection advice generated." }
      }
    ];
  }

  private checkAPIKey() {
    const key = process.env.GEMINI_API_KEY;
    if (key && !key.includes("MY_GEMINI_API_KEY") && key !== "") {
      this.isAiKeyConfigured = true;
      try {
        this.aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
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

  private initializeDocs() {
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
        content: "For Stripe Connect webhooks, signature invalidation blocks (HTTP 400 Bad Request) take place if you are verifying using the wrong shared secret (whsec_***). Make sure:\n1. You are not using your standard dashboard secret for Connect events.\n2. Set standard headers: stripe-signature must match raw express req buffer representation.\n3. Time skew tolerances allow ±300 seconds; synchronize servers using ntpdate clock pools.",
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

  private initializeTickets() {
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
  private getTF_IDF_Vector(text: string, vocab: string[], docsBag: string[][]): number[] {

    const tokens = tokenize(text);
    const docCount = docsBag.length;

    // Term Frequency
    const tfMap = new Map<string, number>();
    tokens.forEach(tk => tfMap.set(tk, (tfMap.get(tk) || 0) + 1));

    return vocab.map(term => {
      const tf = tfMap.get(term) || 0;
      if (tf === 0) return 0;

      // Inverse Document Frequency
      let containingDocs = 0;
      docsBag.forEach(bag => {
        if (bag.includes(term)) containingDocs++;
      });

      const idf = Math.log((1 + docCount) / (1 + containingDocs)) + 1;
      return tf * idf;
    });
  }

  private cosineSimilarity(v1: number[], v2: number[]): number {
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
  public async getEmbeddings(text: string): Promise<number[]> {
    this.checkAPIKey(); // Refresh check if keys are added in UI
    if (this.isAiKeyConfigured && this.aiClient) {
      try {
        const response: any = await this.aiClient.models.embedContent({
          model: "gemini-embedding-2-preview",
          contents: text,
        });
        const emb = response?.embedding || (Array.isArray(response?.embeddings) ? response.embeddings[0] : response?.embeddings);
        if (emb && Array.isArray(emb.values)) {
          return emb.values;
        }
      } catch (e) {
        console.error("Gemini Embed API Error, falling back to algebraic local matching:", e);
      }
    }

    // Mathematical local fallback calculations
    // Build temporary vocabulary from current doc pool
    const vocabularySet = new Set<string>();
    const docBags = this.docs.map(d => {
      const tokens = tokenize(d.title + " " + d.content + " " + (d.category || ""));
      tokens.forEach(t => vocabularySet.add(t));
      return tokens;
    });

    const vocab = Array.from(vocabularySet);
    return this.getTF_IDF_Vector(text, vocab, docBags);
  }

  public async addSupportDoc(title: string, category: string, content: string, triageLevel: 'L1' | 'L2', tenantId = "tenant-default"): Promise<SupportDoc> {
    const newDoc: SupportDoc = {
      id: "doc-" + (this.docs.length + 1),
      title,
      category,
      content,
      triageLevel,
      lastUpdated: new Date().toISOString(),
      tenantId
    };

    // Embed content pre-cache
    newDoc.vector = await this.getEmbeddings(title + " " + content + " " + category);
    this.docs.push(newDoc);
    return newDoc;
  }

  private getKeywordScore(query: string, doc: SupportDoc): number {
    const qTokens = tokenize(query);
    const dText = doc.title + " " + doc.content + " " + (doc.category || "");
    const dTokens = tokenize(dText);
    if (qTokens.length === 0 || dTokens.length === 0) return 0;
    
    let matchCount = 0;
    qTokens.forEach(token => {
      if (dTokens.includes(token)) matchCount++;
    });
    
    return Number((matchCount / Math.sqrt(qTokens.length * dTokens.length)).toFixed(4));
  }

  public async findRelevantContext(query: string, limit = 2, tenantId?: string): Promise<SearchResult[]> {
    const queryVector = await this.getEmbeddings(query);

    // Calculate similarity ranks against docs in system
    const results: SearchResult[] = [];

    for (const doc of this.docs) {
      if (tenantId && doc.tenantId !== tenantId) {
        continue;
      }
      let docVector = doc.vector;
      if (!docVector) {
        // compute on the fly so we maintain indices
        docVector = await this.getEmbeddings(doc.title + " " + doc.content + " " + doc.category);
        doc.vector = docVector;
      }

      // Calculate Semantic similarity
      let vectorScore = 0;
      if (queryVector.length === docVector.length) {
        vectorScore = this.cosineSimilarity(queryVector, docVector);
      } else {
        // Fallback token matching semantic representation
        vectorScore = this.getKeywordScore(query, doc);
      }

      // Calculate Keyword-based matching representation
      const keywordScore = this.getKeywordScore(query, doc);

      // Enterprise Hybrid combination using alpha weight (0.5 balance)
      const alpha = 0.5;
      const score = Number((alpha * vectorScore + (1 - alpha) * keywordScore).toFixed(4));

      results.push({ 
        doc, 
        score,
        vectorScore,
        keywordScore
      });
    }

    // Sort by combined hybrid score, high score to low
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  }

  public async runRAGPipeline(ticketId: string): Promise<RAGResponse> {
    const ticket = this.tickets.find(t => t.id === ticketId);
    if (!ticket) {
      throw new Error("Support Ticket not found in queue.");
    }

    const searchQuery = ticket.title + " " + ticket.description + " " + (ticket.logs || "");
    const retrievedDocs = await this.findRelevantContext(searchQuery, 2, ticket.tenantId);

    // LangChain Style Prompt Engineering & Context Assembly
    const contextText = retrievedDocs
      .map((sr, idx) => `[DOCUMENT RESOURCE #${idx + 1}] (Score: ${sr.score})\nTitle: ${sr.doc.title}\nTriage Priority: ${sr.doc.triageLevel}\nContent: ${sr.doc.content}`)
      .join("\n\n");

    const systemInstruction = 
      "You are an enterprise technical support expert automated engineer, managing customer escalations.\n" +
      "Create a precise, factual, step-by-step resolution draft strictly from the given historical context documents.\n" +
      "If the context documents are not sufficient, provide a generic polite response explaining we are investigating, but highlight any relevant documentation sections that match. NEVER hallucinate system configurations, settings, routes, or headers not specified in the documentation.\n" +
      "Your response must format as professional markdown.\n" +
      "Analyze the logs and categorizations to triage this ticket as either L1 (basic portal/account instructions) or L2 (advanced network infrastructure, DB configuration, system warnings) and specify the classification category.";

    const promptMessage = 
      `CUSTOMER SUPPORT TICKET RESOLVER ENGINE:\n\n` +
      `[TICKET DETAILS]\n` +
      `Id: ${ticket.id}\n` +
      `Title: ${ticket.title}\n` +
      `Customer Name: ${ticket.customerName} (${ticket.customerEmail})\n` +
      `Severity Priority: ${ticket.priority}\n` +
      `Original Ticket Message: ${ticket.description}\n` +
      `System Raw Logs:\n${ticket.logs || "No logs available"}\n\n` +
      `--------------------------------------------------\n` +
      `[RETRIEVED VECTOR CONTEXT DOCUMENTS]\n` +
      `${contextText || "No context records retrieved."}\n` +
      `--------------------------------------------------\n\n` +
      `TASK PARAMETERS:\n` +
      `1. Generate a Support Draft Response using the document context templates above.\n` +
      `2. Identify the triage complexity level. Is it L1 or L2?\n` +
      `3. Propose the correct platform category (e.g. 'IAM & Identity', 'Network & API Access', 'Core Infrastructure', 'Webhooks & Notifications', 'User Portal').\n`;

    let resolutionDraft = "";
    let confidenceScore = retrievedDocs.length > 0 ? retrievedDocs[0].score : 0.5;
    let triageLevel: TriageLevel = ticket.priority === 'urgent' || ticket.priority === 'high' ? 'L2' : 'L1';
    let suggestedCategory = ticket.category;

    this.checkAPIKey();
    if (this.isAiKeyConfigured && this.aiClient) {
      try {
        const response = await this.aiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptMessage,
          config: {
            systemInstruction,
            temperature: 0.2, // low temperature for precise factual responses
          }
        });

        const rawText = response.text || "";
        resolutionDraft = rawText;

        // Auto extract Triage level from resolution text
        if (rawText.toLowerCase().includes("triage level: l2") || rawText.toLowerCase().includes("l2 triage") || rawText.toLowerCase().includes("level: l2")) {
          triageLevel = 'L2';
        } else if (rawText.toLowerCase().includes("triage level: l1") || rawText.toLowerCase().includes("l1 triage") || rawText.toLowerCase().includes("level: l1")) {
          triageLevel = 'L1';
        }

        // Guess category
        const categories = ['IAM & Identity', 'Network & API Access', 'Core Infrastructure', 'Webhooks & Notifications', 'User Portal'];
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
      // Fallback response builder - fully formatted markdown reflecting standard retrieval!
      resolutionDraft = this.generateFallbackMarkdown(ticket, retrievedDocs);
    }

    // Update ticket state properties
    ticket.resolutionDraft = resolutionDraft;
    ticket.confidenceScore = confidenceScore;
    ticket.suggestedCategory = suggestedCategory;
    ticket.triageLevel = triageLevel;
    ticket.status = 'triaged';
    ticket.retrievedDocs = retrievedDocs.map(r => r.doc.id);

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

  private generateFallbackMarkdown(ticket: SupportTicket, retrievedDocs: SearchResult[]): string {
    let topDocText = "";
    let triage: TriageLevel = 'L1';
    let category = "General Support";

    if (retrievedDocs.length > 0 && retrievedDocs[0].score > 0.1) {
      const bestMatch = retrievedDocs[0].doc;
      topDocText = `Best matching context from our Knowledge Base: **${bestMatch.title}** (${bestMatch.category}):\n\n${bestMatch.content}`;
      triage = bestMatch.triageLevel;
      category = bestMatch.category;
    } else {
      topDocText = "No direct documentation matched this issue precisely. Our support engineering staff will review the ticket parameters.";
    }

    return `### 🤖 Automated Support Agent Draft Resolution\n` +
      `*Draft produced using Local Algebraic TF-IDF RAG search (Cosine Similarity: ${retrievedDocs.length > 0 ? (retrievedDocs[0].score * 100).toFixed(0) + "%" : "N/A"})*\n\n` +
      `Hello ${ticket.customerName},\n\n` +
      `Thank you for contacting Technical Support. We analyzed your ticket regarding: **"${ticket.title}"**.\n\n` +
      `**Resolution / Actionable Steps:**\n` +
      `Based on the technical error logs provided, here is the suggested solution:\n\n` +
      `---\n` +
      `${topDocText}\n` +
      `---\n\n` +
      `**Analysis & Workflow Escalation Rules:**\n` +
      `- **Initial Classification Priority**: Triage Level **${triage}** has been automatically recommended.\n` +
      `- **System Category Tag**: **${category}**\n` +
      `- **Action Item**: Please carry out the listed configuration adjustments. If unauthorized failures persist after link renewal/token generation, let us verify your setup parameters.\n\n` +
      `Best regards,\n` +
      `Support RAG Agent Dispatch`;
  }
}
