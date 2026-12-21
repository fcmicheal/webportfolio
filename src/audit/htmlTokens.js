export function tokenizeHtml(html) {
  const input = String(html ?? "");
  const tokens = [];
  let index = 0;
  const rawTextTags = new Set(["script", "style"]);

  const readComment = () => {
    const start = index;
    const end = input.indexOf("-->", index + 4);
    index = end === -1 ? input.length : end + 3;
    tokens.push({ type: "comment", text: input.slice(start, index) });
  };

  const readTag = () => {
    const start = index;
    index++;
    if (input[index] === "!") {
      if (input.startsWith("<!--", start)) {
        readComment();
      } else {
        const end = input.indexOf(">", index);
        index = end === -1 ? input.length : end + 1;
        tokens.push({ type: "comment", text: input.slice(start, index) });
      }
      return;
    }
    const closing = input[index] === "/";
    if (closing) index++;
    let name = "";
    while (index < input.length && /[^\s/>]/.test(input[index])) name += input[index++];
    name = name.toLowerCase();
    const attributes = {};
    while (index < input.length) {
      while (/\s/.test(input[index] ?? "")) index++;
      if (input[index] === ">") { index++; break; }
      if (input[index] === "/" && input[index + 1] === ">") { index += 2; break; }
      if (closing) { index++; continue; }
      let attrName = "";
      while (index < input.length && !/[\s=>]/.test(input[index])) attrName += input[index++];
      attrName = attrName.toLowerCase();
      if (!attrName) { index++; continue; }
      while (/\s/.test(input[index] ?? "")) index++;
      let value = "";
      if (input[index] === "=") {
        index++;
        while (/\s/.test(input[index] ?? "")) index++;
        const quote = input[index];
        if (quote === "\"" || quote === "'") {
          index++;
          const valueStart = index;
          while (index < input.length && input[index] !== quote) index++;
          value = input.slice(valueStart, index);
          if (input[index] === quote) index++;
        } else {
          const valueStart = index;
          while (index < input.length && !/[\s>]/.test(input[index])) index++;
          value = input.slice(valueStart, index);
        }
      }
      attributes[attrName] = value;
    }
    if (closing) tokens.push({ type: "end", tag: name });
    else tokens.push({ type: "start", tag: name, attributes, void: new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]).has(name) });
  };

  let rawTag = null;
  while (index < input.length) {
    if (rawTag) {
      const match = new RegExp(`</${rawTag}\\s*>`, "ig").exec(input.slice(index));
      if (!match) {
        tokens.push({ type: "text", text: input.slice(index) });
        index = input.length;
      } else {
        const text = input.slice(index, index + match.index);
        if (text) tokens.push({ type: "text", text });
        index += match.index;
        readTag();
        rawTag = null;
      }
      continue;
    }
    if (input.startsWith("<!--", index)) {
      readComment();
    } else if (input[index] === "<") {
      const end = input.indexOf(">", index);
      if (end === -1) {
        tokens.push({ type: "text", text: input.slice(index) });
        index = input.length;
      } else {
        const before = index;
        readTag();
        const token = tokens[tokens.length - 1];
        if (token?.type === "start" && rawTextTags.has(token.tag)) rawTag = token.tag;
        if (index === before) index++;
      }
    } else {
      let end = input.indexOf("<", index);
      if (end === -1) end = input.length;
      const text = input.slice(index, end);
      if (text) tokens.push({ type: "text", text });
      index = end;
    }
  }
  return tokens;
}

export function tokensToElements(tokens) {
  const root = { type: "element", tag: "root", attributes: {}, children: [], text: "" };
  const stack = [root];
  const voidTags = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
  for (const token of tokens ?? []) {
    if (token.type === "text") {
      const parent = stack[stack.length - 1];
      parent.text += token.text;
      parent.children.push({ type: "text", text: token.text });
    } else if (token.type === "comment") {
      stack[stack.length - 1].children.push(token);
    } else if (token.type === "start" && !token.void) {
      const element = { type: "element", tag: token.tag, attributes: token.attributes ?? {}, children: [], text: "" };
      stack[stack.length - 1].children.push(element);
      stack.push(element);
    } else if (token.type === "start" && token.void) {
      stack[stack.length - 1].children.push({ type: "element", tag: token.tag, attributes: token.attributes ?? {}, children: [], text: "" });
    } else if (token.type === "end") {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === token.tag) { stack.length = i; break; }
      }
    }
  }
  return root;
}

export const htmlTokens = tokenizeHtml;
export const elementsFromTokens = tokensToElements;
