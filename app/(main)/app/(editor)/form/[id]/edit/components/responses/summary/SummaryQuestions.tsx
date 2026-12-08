import { useContext, useState } from "react";
import { useFormEditorStore } from "@/stores/form-editor-store";
import { useShallow } from "zustand/react/shallow";
import OptionsTypeChart from "./charts/OptionsTypeChart";
import GridTypeChart from "./charts/GridTypeChart";
import TextTypeChart from "./charts/TextTypeChart";
import { ResponsesContext } from "../../ResponsesSection";
import MarkdownRenderer from "@/app/components/ui/MarkdownRenderer";

const PREVIEW_LIMIT = 100;

const getPreviewMarkdown = (text: string, maxLength = PREVIEW_LIMIT) => {
  if (!text || text.length <= maxLength) return text;
  const truncated = text.slice(0, maxLength).replace(/\s+\S*$/, "");
  return `${truncated}...`;
};

export default function SummaryQuestions() {
  const questionIds = useFormEditorStore(
    useShallow((s) => s.form.questions.map((q) => q.id)),
  );

  return (
    <>
      {questionIds.map((qId) => (
        <SummaryQuestionCard key={qId} qId={qId} />
      ))}
    </>
  );
}

function SummaryQuestionCard({ qId }: { qId: string }) {
  const responses = useContext(ResponsesContext);
  const { question, isQuiz } = useFormEditorStore(
    useShallow((s) => ({
      question: s.form.questions.find((q) => q.id === qId),
      isQuiz: s.form.settings.isQuiz,
    })),
  );

  const [expanded, setExpanded] = useState(false);

  if (!question) return null;

  const sq = responses
    ?.map((r) => r.data.submissionQuestions.find((item) => item.id === qId))
    .filter((item) => item !== undefined);

  const isTruncated = (question.title?.length ?? 0) > PREVIEW_LIMIT;

  return (
    <div className="bg-foreground border border-border p-8 space-y-6 rounded-3xl min-w-0">
      <div className="w-full min-w-0">
        <div className="w-full min-w-0 overflow-hidden">
          <MarkdownRenderer
            content={
              expanded || !isTruncated
                ? question.title
                : getPreviewMarkdown(question.title, PREVIEW_LIMIT)
            }
          />
        </div>

        {isTruncated && (
          <button
            type="button"
            className="text-brand mt-2 text-sm font-medium"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Lebih sedikit" : "Lebih banyak"}
          </button>
        )}
      </div>

      {["radio", "checkbox", "select"].includes(question.type) && (
        <OptionsTypeChart
          options={question.options}
          correctAnswers={question.correctAnswers}
          sq={sq}
          isQuiz={isQuiz}
        />
      )}
      {question.type === "text" && (
        <TextTypeChart
          correctAnswers={question.correctAnswers}
          sq={sq}
          isQuiz={isQuiz}
        />
      )}
      {["grid-radio", "grid-checkbox"].includes(question.type) && (
        <GridTypeChart
          rows={question.grid.rows}
          cols={question.grid.columns}
          correctAnswers={question.correctAnswers}
          sq={sq}
          isQuiz={isQuiz}
        />
      )}
    </div>
  );
}
