import { NumberInput } from "@/app/components/ui/inputs";
import { useFormEditorStore } from "@/stores/form-editor-store";
import { useContext, useEffect, useState } from "react";
import { LuChevronDown, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { ResponsesContext } from "../../ResponsesSection";
import { useShallow } from "zustand/react/shallow";
import PreviewEditorQuestion from "@/app/components/ui/form/question-parts/editor/PreviewEditorQuestion";
import TextResponses from "./responses-parts/TextResponses";
import OptionsResponses from "./responses-parts/OptionsResponses";
import GridResponses from "./responses-parts/GridResponses";

const stripMarkdown = (md?: string) => {
  if (!md) return "";
  return md
    .replace(/```[\s\S]*?```/g, "[Code]")
    .replace(/[#>*_~`[\]()!-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

export default function Questions() {
  const { questions, isQuiz } = useFormEditorStore(
    useShallow((s) => ({
      questions: s.form.questions,
      isQuiz: s.form.settings.isQuiz,
    })),
  );

  const questionIds = questions.map((q) => q.id);
  const [displayed, setDisplayed] = useState<string>(questionIds[0] ?? "");
  const [index, setIndex] = useState<number>(0);
  const [number, setNumber] = useState<number>(1);
  const [openSelect, setOpenSelect] = useState(false);

  const responses = useContext(ResponsesContext);

  useEffect(() => {
    if (questionIds.length > 0) {
      setDisplayed(questionIds[0]);
      setNumber(1);
      setIndex(0);
    }
  }, [questions]);

  // Keep early return AFTER all hooks
  if (!questions.length) return null;

  const currentQuestion = questions[index] ?? questions[0];
  const sq = responses
    ?.map((r) => r.data.submissionQuestions.find((sq) => sq.id === displayed))
    .filter((sq) => sq !== undefined);

  const changeDisplayed = (value: string) => {
    const idx = questionIds.findIndex((id) => id === value);
    if (idx === -1) {
      const fallbackIdx = Math.max(
        0,
        questionIds.findIndex((id) => id === displayed),
      );
      setNumber(fallbackIdx + 1);
      setIndex(fallbackIdx);
      return;
    }
    setDisplayed(value);
    setNumber(idx + 1);
    setIndex(idx);
  };

  return (
    <>
      <div className="bg-foreground border border-border p-8 space-y-6 rounded-3xl">
        <div className="flex flex-col sm:flex-row gap-6 justify-between items-center">
          <>
            {openSelect && (
              <div
                className="w-screen h-screen fixed inset-0 z-100"
                onClick={() => setOpenSelect(false)}
              />
            )}
            <div
              className={`w-full sm:max-w-sm relative text-sm ${openSelect ? "z-110" : ""}`}
            >
              <button
                type="button"
                className={`flex items-center justify-between px-6 w-full h-14 border rounded-full transition-all outline-none
                  ${openSelect ? "bg-foreground border-brand shadow-[0_0_0_5px_var(--brand)]/12" : "bg-brand-light/10 border-border hover:border-muted-dark"}
                `}
                onClick={() => setOpenSelect(!openSelect)}
              >
                <span className="text-left truncate flex-1 min-w-0">
                  {stripMarkdown(
                    questions.find((q) => q.id === displayed)?.title,
                  )}
                </span>
                <LuChevronDown
                  className="text-muted-darker shrink-0 ml-2"
                  size={18}
                />
              </button>

              <div
                hidden={!openSelect}
                className="absolute mt-2 left-0 w-full bg-foreground border border-border rounded-3xl shadow-lg p-2 z-50"
              >
                <div className="max-h-64 overflow-auto">
                  <div className="w-full flex flex-col gap-1">
                    {questions.map((q) => (
                      <button
                        type="button"
                        key={q.id}
                        className="w-full text-left px-5 py-3 rounded-4xl hover:bg-brand-light/10 transition-colors outline-none"
                        onClick={() => {
                          changeDisplayed(q.id);
                          setOpenSelect(false);
                        }}
                      >
                        <div className="min-h-9 flex items-center w-full min-w-0">
                          <span className="line-clamp-2 break-words">
                            {stripMarkdown(q.title)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>

          <div className="flex gap-3 items-center">
            <button
              type="button"
              className="p-2 rounded-full hover:bg-muted-light active:bg-muted"
              onClick={() => changeDisplayed(questionIds[number - 2])}
              disabled={index === 0}
            >
              <LuChevronLeft size={18} />
            </button>
            <NumberInput
              value={number ?? 1}
              onChange={(e) => setNumber(Number(e.target.value))}
              onBlur={(e) =>
                changeDisplayed(questionIds[Number(e.target.value) - 1])
              }
              min={1}
              max={questionIds.length}
            />
            <span className="ml-3">
              /<span className="ml-3">{questionIds.length}</span>
            </span>
            <button
              type="button"
              className="p-2 rounded-full hover:bg-muted-light active:bg-muted"
              onClick={() => changeDisplayed(questionIds[number])}
              disabled={index === questionIds.length - 1}
            >
              <LuChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <PreviewEditorQuestion q={currentQuestion} />

      <div className="bg-foreground border border-border p-8 space-y-6 rounded-3xl">
        <div>Respon</div>
        <hr className="border-border rounded-full" />
        {["radio", "checkbox", "select"].includes(currentQuestion.type) && (
          <OptionsResponses sq={sq} isQuiz={isQuiz} />
        )}
        {["text"].includes(currentQuestion.type) && (
          <TextResponses sq={sq} isQuiz={isQuiz} />
        )}
        {["grid-radio", "grid-checkbox"].includes(currentQuestion.type) && (
          <GridResponses sq={sq} isQuiz={isQuiz} />
        )}
      </div>
    </>
  );
}
