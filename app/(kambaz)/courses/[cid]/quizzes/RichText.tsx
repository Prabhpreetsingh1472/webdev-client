"use client";
import { useEffect, useRef } from "react";
import Editor, { BtnBold, BtnItalic, BtnUnderline, Toolbar } from "react-simple-wysiwyg";

const allowedTags = new Set(["B", "STRONG", "I", "EM", "U", "BR", "DIV", "P", "UL", "OL", "LI"]);

function cleanRichText(html: string) {
  const source = document.createElement("template");
  source.innerHTML = html;
  const clean = document.createElement("div");
  const copy = (parent: HTMLElement, children: NodeListOf<ChildNode>) => {
    for (const child of children) {
      if (child.nodeType === Node.TEXT_NODE) parent.append(child.textContent ?? "");
      if (!(child instanceof Element)) continue;
      if (allowedTags.has(child.tagName)) {
        const element = document.createElement(child.tagName.toLowerCase());
        copy(element, child.childNodes);
        parent.append(element);
      } else if (!["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(child.tagName)) {
        copy(parent, child.childNodes);
      }
    }
  };
  copy(clean, source.content.childNodes);
  return clean.innerHTML;
}

export function RichText({ value }: { value: string }) {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (content.current) content.current.innerHTML = cleanRichText(value);
  }, [value]);
  return <div ref={content} className="whitespace-pre-wrap break-words" />;
}

export default function RichTextEditor({
  label, value, onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const cleanValue = typeof document === "undefined" ? "" : cleanRichText(value);
  return (
    <div>
      <div className="mb-1 font-medium">{label}</div>
      <Editor
        value={cleanValue}
        onChange={(event) => onChange(cleanRichText(event.target.value))}
        role="textbox"
        aria-label={label}
        aria-multiline
        className="min-h-24 whitespace-pre-wrap"
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
        }}
        onDrop={(event) => event.preventDefault()}
      >
        <Toolbar aria-label={`${label} formatting`}>
          <BtnBold />
          <BtnItalic />
          <BtnUnderline />
        </Toolbar>
      </Editor>
    </div>
  );
}
