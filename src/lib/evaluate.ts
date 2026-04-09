/**
 * Safe expression evaluation (BODMAS / PEMDAS) without using eval().
 *
 * We accept the operators + - × ÷ * / and parentheses. Unicode minus − is
 * normalized to ASCII "-". Spaces are ignored.
 */

/** Turn display-style operators into what the parser expects (ASCII). */
export function normalizeExpression(raw: string): string {
  return raw
    .replace(/\s+/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-");
}

export type EvaluateResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

type Token =
  | { type: "number"; value: number }
  | { type: "op"; value: "+" | "-" | "*" | "/" }
  | { type: "lparen" }
  | { type: "rparen" };

/**
 * Split the normalized expression into tokens. Supports decimal numbers.
 * Throws a string message on invalid characters or malformed number.
 */
function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i += 1;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i += 1;
      continue;
    }
    if (ch === "+" || ch === "*" || ch === "/") {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }
    // Minus can be unary or binary; we emit it as op and let the parser decide.
    if (ch === "-") {
      tokens.push({ type: "op", value: "-" });
      i += 1;
      continue;
    }

    if ((ch >= "0" && ch <= "9") || ch === ".") {
      let j = i;
      let sawDot = false;
      while (j < input.length) {
        const c = input[j];
        if (c >= "0" && c <= "9") {
          j += 1;
          continue;
        }
        if (c === "." && !sawDot) {
          sawDot = true;
          j += 1;
          continue;
        }
        break;
      }
      const slice = input.slice(i, j);
      if (slice === "." || slice.endsWith(".") && slice.length === 1) {
        throw "Invalid number";
      }
      const value = Number(slice);
      if (!Number.isFinite(value)) {
        throw "Invalid number";
      }
      tokens.push({ type: "number", value });
      i = j;
      continue;
    }

    throw "Invalid character in expression";
  }

  return tokens;
}

/**
 * Recursive-descent parser with classic precedence:
 *   expression -> term (('+' | '-') term)*
 *   term       -> factor (('*' | '/') factor)*
 *   factor     -> unary
 *   unary      -> '-' unary | primary
 *   primary    -> number | '(' expression ')'
 */
class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const t = this.tokens[this.pos++];
    if (!t) {
      throw "Unexpected end of expression";
    }
    return t;
  }

  parseExpression(): number {
    let left = this.parseTerm();
    while (true) {
      const t = this.peek();
      if (t?.type === "op" && (t.value === "+" || t.value === "-")) {
        this.consume();
        const right = this.parseTerm();
        left = t.value === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseTerm(): number {
    let left = this.parseUnary();
    while (true) {
      const t = this.peek();
      if (t?.type === "op" && (t.value === "*" || t.value === "/")) {
        this.consume();
        const right = this.parseUnary();
        if (t.value === "/") {
          if (right === 0) {
            throw "Cannot divide by zero";
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const t = this.peek();
    if (t?.type === "op" && t.value === "-") {
      this.consume();
      return -this.parseUnary();
    }
    return this.parsePrimary();
  }

  private parsePrimary(): number {
    const t = this.consume();
    if (t.type === "number") {
      return t.value;
    }
    if (t.type === "lparen") {
      const inner = this.parseExpression();
      const close = this.consume();
      if (close.type !== "rparen") {
        throw "Missing closing parenthesis";
      }
      return inner;
    }
    throw "Unexpected token";
  }

  parseAll(): number {
    if (this.tokens.length === 0) {
      throw "Empty expression";
    }
    const value = this.parseExpression();
    if (this.pos < this.tokens.length) {
      throw "Unexpected extra input";
    }
    return value;
  }
}

/**
 * Evaluate a user-facing expression string. Display operators (× ÷) are OK.
 */
export function evaluateExpression(expression: string): EvaluateResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { ok: false, error: "Nothing to evaluate" };
  }

  const normalized = normalizeExpression(trimmed);

  if (!normalized) {
    return { ok: false, error: "Nothing to evaluate" };
  }

  try {
    const tokens = tokenize(normalized);
    const parser = new Parser(tokens);
    const value = parser.parseAll();
    if (!Number.isFinite(value)) {
      return { ok: false, error: "Result is not a finite number" };
    }
    return { ok: true, value };
  } catch (e) {
    const message = typeof e === "string" ? e : "Invalid expression";
    return { ok: false, error: message };
  }
}
