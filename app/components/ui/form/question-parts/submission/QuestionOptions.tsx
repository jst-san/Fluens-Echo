"use client";

import { CheckInput } from "@/app/components/ui/inputs";
import OptionLabel from "@/app/components/ui/form/OptionLabel";
import { useFormSubmissionStore } from "@/stores/form-submission-store";
import { QuestionType, SubmissionQuestion } from "@/types/form";
import { useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import MarkdownRenderer from "../../../MarkdownRenderer";

export default function QuestionOptions(q: SubmissionQuestion) {
  const [openSelect, setOpenSelect] = useState(false);
  const setAnswers = useFormSubmissionStore((s) => s.setAnswers);

  return (
    <>
      {(q.type === "radio" || q.type === "checkbox") && (
        <div className="space-y-3">
          {(q.options || []).map((o) => {
            const isSelected = q.answers?.includes(o.id);

            return (
              <OptionLabel
                key={o.id}
                className={`${isSelected ? "bg-brand-light/10 border-brand" : "bg-foreground border-border hover:border-muted-dark hover:bg-brand-light/10"}`}
              >
                <CheckInput
                  id={o.id}
                  type={q.type as any}
                  onChange={(e) => {
                    setAnswers(q.id, o.id, e.target.checked);
                  }}
                  checked={isSelected}
                  name={q.id}
                />
                <span className="flex-1 text-sm outline-none resize-none">
                  <div className="w-full max-w-full grid">
                    <MarkdownRenderer content={o.title} />
                  </div>
                </span>
              </OptionLabel>
            );
          })}

          {Boolean(q.answers.length && q.type === "radio") && (
            <button
              type="button"
              className="inline-block mt-2 px-2 py-1 text-sm text-muted-darker hover:text-brand font-medium transition-colors"
              onClick={() => setAnswers(q.id, q.answers, false)}
            >
              Hapus jawaban
            </button>
          )}
        </div>
      )}

      {q.type === "select" && (
        <>
          {openSelect && (
            <div
              className="w-screen h-screen fixed inset-0 z-100"
              onClick={() => setOpenSelect(false)}
            ></div>
          )}
          <div
            className={`w-full max-w-sm relative text-sm ${openSelect ? "z-100" : ""}`}
          >
            {" "}
            <button
              type="button"
              className={`flex items-center justify-between px-6 w-full h-14 border rounded-full transition-all outline-none
                ${openSelect ? "bg-foreground border-brand shadow-[0_0_0_5px_var(--brand)]/12" : "bg-brand-light/10 border-border hover:border-muted-dark"}
              `}
              onClick={() => setOpenSelect(!openSelect)}
            >
              <span className="text-left truncate">
                {q.options.find((o) => o.id === q.answers[0])?.title ||
                  "Pilih opsi..."}
              </span>
              <LuChevronDown className="text-muted-darker" size={18} />
            </button>
            <div
              hidden={!openSelect || !q.options.length}
              className="absolute mt-2 left-0 w-full bg-foreground border border-border rounded-3xl shadow-lg p-2 z-50"
            >
              <div className="max-h-64 overflow-auto">
                <div className="w-full flex flex-col gap-1">
                  {q.options?.map((o) => (
                    <button
                      type="button"
                      key={o.id}
                      className="w-full flex text-left px-5 py-3 rounded-4xl hover:bg-brand-light/10 transition-colors outline-none"
                      onClick={() => {
                        setAnswers(q.id, o.id);
                        setOpenSelect(false);
                      }}
                    >
                      <div className="min-h-9 flex items-center">{o.title}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {Boolean(q.answers.length) && (
            <button
              type="button"
              className="block mt-3 px-2 py-1 text-sm text-muted-darker hover:text-brand font-medium transition-colors"
              onClick={() => setAnswers(q.id, q.answers, false)}
            >
              Hapus jawaban
            </button>
          )}
        </>
      )}
    </>
  );
}
