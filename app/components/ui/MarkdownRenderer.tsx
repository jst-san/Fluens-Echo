import ReactMarkdown, { Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

export default function MarkdownRenderer({
  content,
  className,
}: {
  content?: string;
  className?: string;
}) {
  return (
    <div
      className={`prose w-full min-w-0 overflow-hidden break-words ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

const components: Components = {
  a: ({ ...props }) => (
    <a
      className="break-all"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),
  pre: ({ ...props }) => (
    <pre className="max-w-full overflow-x-auto p-0" {...props} />
  ),
  table: ({ ...props }) => (
    <div className="w-full overflow-x-auto">
      <table {...props} />
    </div>
  ),
};
