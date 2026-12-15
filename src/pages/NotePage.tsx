import { useEffect } from "react";
import { Link, useNavigationType, useParams } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeTyplet from "rehype-typlet";
import rehypeFixTypletArrows from "@/lib/rehypeFixTypletArrows";
import "typlet/fonts/typlet.css";
import { ArrowLeft, Github, Linkedin } from "lucide-react";

const typletPreamble = `
#let ket(x) = $lr(|#x chevron.r)$
#let bra(x) = $lr(chevron.l #x|)$
#let braket(a, b) = $lr(chevron.l #a | #b chevron.r)$
#let id4 = $bb(1)_4$
`;
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatNoteDate, useNote } from "@/lib/notes";

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="text-2xl font-medium text-[--foreground] mt-10 mb-4">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl font-medium text-[--foreground] mt-8 mb-3">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg font-medium text-[--foreground] mt-6 mb-2">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="text-[--secondary-foreground] leading-relaxed mb-4">{children}</p>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className="text-[--foreground] underline underline-offset-4 hover:text-[--muted-foreground] transition-colors"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-6 space-y-2 mb-4 text-[--secondary-foreground]">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-2 mb-4 text-[--secondary-foreground]">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[--border] pl-4 italic text-[--muted-foreground] my-4">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="bg-[--card] border border-[--border] rounded-lg p-4 overflow-x-auto mb-5 text-sm leading-relaxed text-[--foreground] [&_code]:bg-transparent [&_code]:p-0 [&_code]:rounded-none">
      {children}
    </pre>
  ),
  code: ({ className, children }) => {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return <code className="font-mono text-sm text-[--foreground]">{children}</code>;
    }
    return (
      <code className="font-mono text-sm bg-[--muted] text-[--foreground] px-1.5 py-0.5 rounded">
        {children}
      </code>
    );
  },
  hr: () => <Separator className="my-8" />,
  table: ({ children }) => (
    <div className="overflow-x-auto my-6">
      <table className="w-full border-collapse border border-[--border] text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-[--border] bg-[--card] px-3 py-2 text-left font-medium text-[--foreground]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-[--border] px-3 py-2 text-[--secondary-foreground]">{children}</td>
  ),
};

const NotePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigationType = useNavigationType();
  const note = useNote(slug);
  const preamble = note?.preamble
    ? `${typletPreamble}\n${note.preamble}`
    : typletPreamble;

  useEffect(() => {
    if (navigationType === "PUSH") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [slug, navigationType]);

  return (
    <div className="min-h-screen bg-[--background]">
      <header className="fixed top-0 left-0 right-0 z-50 bg-[--background] backdrop-blur-sm border-b border-[--border]">
        <div className="w-screen md:max-w-2xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xl font-medium text-[--foreground] hover:text-[--muted-foreground] transition-colors">
              leon rode
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="bg-transparent hover:bg-[--muted] backdrop-blur-sm border text-[--primary]"
              asChild
            >
              <a href="https://github.com/leonrode" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <Github className="h-4 w-4" />
              </a>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="bg-transparent hover:bg-[--muted] backdrop-blur-sm border text-[--primary]"
              asChild
            >
              <a href="https://www.linkedin.com/in/leon-rode/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <Linkedin className="h-4 w-4" />
              </a>
            </Button>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/#notes" className="flex items-center gap-2 text-[--muted-foreground] hover:text-[--foreground]">
              <ArrowLeft className="h-4 w-4" />
              notes
            </Link>
          </Button>
        </div>
      </header>

      <main className="w-screen md:max-w-3xl mx-auto px-6 pt-28 pb-20">
        {!note ? (
          <div className="py-16 text-center space-y-4">
            <h1 className="text-2xl font-medium text-[--foreground]">note not found</h1>
            <p className="text-[--muted-foreground] text-sm">
              no markdown note matched the slug &ldquo;{slug}&rdquo;.
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
                back to portfolio
              </Link>
            </Button>
          </div>
        ) : (
          <article>
            <Link
              to="/#notes"
              className="inline-flex items-center gap-2 text-sm text-[--muted-foreground] hover:text-[--foreground] transition-colors mb-8"
            >
              <ArrowLeft className="h-4 w-4" />
              back to notes
            </Link>

            <header className="space-y-4 mb-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[--muted-foreground]">
                {note.date && <span>{formatNoteDate(note.date)}</span>}
                {note.date && <span>•</span>}
                <span>{note.readingTime}</span>
              </div>
              <h1 className="text-3xl font-medium text-[--foreground] leading-tight">
                {note.title}
              </h1>
              {note.summary && (
                <p className="text-base text-[--muted-foreground] leading-relaxed">
                  {note.summary}
                </p>
              )}
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {note.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </header>

            <Separator className="my-8" />

            <div className="note-prose">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[[rehypeTyplet, { preamble }], rehypeFixTypletArrows]}
                components={markdownComponents}
              >
                {note.content}
              </ReactMarkdown>
            </div>
          </article>
        )}
      </main>
    </div>
  );
};

export default NotePage;
