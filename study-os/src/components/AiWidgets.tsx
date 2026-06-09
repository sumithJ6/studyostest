import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Maximize, Minimize } from "lucide-react";

export const WidgetRenderer = ({ widget }: { widget: any }) => {
    const { user } = useAuth();
    const [isFullscreen, setIsFullscreen] = useState(false);
    const type = widget.type;
    const data = widget.data;
    const isDark = user?.theme === "dark";
    
    if (!data) return null;

    const baseClass = `p-6 my-4 border-4 rounded-none shadow-[8px_8px_0px_currentColor] relative transition-all ${isDark ? 'border-white bg-zinc-900 text-white shadow-[8px_8px_0px_white]' : 'border-black bg-white text-black shadow-[8px_8px_0px_#000]'}`;

    let content = null;
    switch (type) {
        case "quiz": content = <QuizWidget data={data} baseClass={baseClass} />; break;
        case "flashcards": content = <FlashcardsWidget data={data} baseClass={baseClass} />; break;
        case "timeline": content = <TimelineWidget data={data} baseClass={baseClass} />; break;
        case "vocab": content = <VocabWidget data={data} baseClass={baseClass} />; break;
        case "pros_cons": content = <ProsConsWidget data={data} baseClass={baseClass} />; break;
        case "stepper": content = <StepperWidget data={data} baseClass={baseClass} />; break;
        case "mnemonics": content = <MnemonicsWidget data={data} baseClass={baseClass} />; break;
        case "fill_blank": content = <FillBlankWidget data={data} baseClass={baseClass} />; break;
        case "debate": content = <DebateWidget data={data} baseClass={baseClass} />; break;
        case "checklist": content = <ChecklistWidget data={data} baseClass={baseClass} />; break;
        case "matching": content = <MatchingWidget data={data} baseClass={baseClass} />; break;
        case "code_review": content = <CodeReviewWidget data={data} baseClass={baseClass} />; break;
        case "scenario": content = <ScenarioWidget data={data} baseClass={baseClass} />; break;
        case "equation": content = <EquationWidget data={data} baseClass={baseClass} />; break;
        case "study_plan": content = <StudyPlanWidget data={data} baseClass={baseClass} />; break;
        case "mindmap": content = <MindmapWidget data={data} baseClass={baseClass} />; break;
        default: content = <div className="text-red-500 font-bold p-4 border-2 border-red-500">Unknown Interactive Widget: {type}</div>;
    }

    return (
        <div className={isFullscreen ? "fixed inset-0 z-[100] overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-8" : "relative w-full"}>
            <div className={`relative ${isFullscreen ? 'w-full max-w-6xl' : 'w-full'}`}>
                {content}
                <button 
                    type="button"
                    onClick={() => setIsFullscreen(!isFullscreen)} 
                    className="absolute top-2 right-2 p-2 bg-black text-white hover:bg-zinc-800 transition border-2 border-transparent shadow-[2px_2px_0px_#000] z-20"
                >
                    {isFullscreen ? <Minimize size={16}/> : <Maximize size={16}/>}
                </button>
            </div>
        </div>
    );
};

// 1. Quiz Widget
const QuizWidget = ({ data, baseClass }: any) => {
    const [selected, setSelected] = useState<Record<number, string>>({});
    return (
        <div className={baseClass}>
            <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6 text-blue-500">📝 Practice Quiz</h3>
            <div className="space-y-8">
                {data.map((q: any, i: number) => {
                    const isCorrect = selected[i] === q.answer;
                    const hasAnswered = !!selected[i];
                    return (
                        <div key={i} className="space-y-4">
                            <h4 className="font-bold text-lg">{i + 1}. {q.q}</h4>
                            <div className="flex flex-col gap-2">
                                {q.options.map((opt: string) => {
                                    const isSelected = selected[i] === opt;
                                    const isActuallyCorrect = opt === q.answer;
                                    let btnClass = "border-2 border-current p-3 text-left font-bold transition hover:bg-zinc-200 hover:text-black";
                                    if (hasAnswered) {
                                        if (isSelected && isCorrect) btnClass += " bg-green-400 text-black border-transparent";
                                        else if (isSelected && !isCorrect) btnClass += " bg-red-400 text-black border-transparent";
                                        else if (isActuallyCorrect) btnClass += " bg-green-200 text-black border-transparent";
                                        else btnClass += " opacity-50";
                                    }
                                    return (
                                        <button key={opt} disabled={hasAnswered} onClick={() => setSelected({ ...selected, [i]: opt })} className={btnClass}>
                                            {opt}
                                        </button>
                                    );
                                })}
                            </div>
                            {hasAnswered && (
                                <div className={`text-sm font-black uppercase tracking-widest ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                                    {isCorrect ? "✅ Correct" : "❌ Incorrect, correct answer is: " + q.answer}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// 2. Flashcards Widget
const FlashcardsWidget = ({ data, baseClass }: any) => {
    const [flipped, setFlipped] = useState<Record<number, boolean>>({});
    return (
        <div className={`${baseClass} bg-yellow-100 text-black border-black shadow-[8px_8px_0px_#000]`}>
            <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-black pb-2 mb-6">🎴 Flashcards</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {data.map((f: any, i: number) => (
                    <div key={i} onClick={() => setFlipped({ ...flipped, [i]: !flipped[i] })} className="shrink-0 w-64 h-48 border-4 border-black bg-white p-6 flex items-center justify-center text-center cursor-pointer hover:bg-yellow-50 transition transform hover:-translate-y-1">
                        <span className="font-bold text-lg">{flipped[i] ? f.back : f.front}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 3. Timeline
const TimelineWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6">⏳ Timeline</h3>
        <div className="border-l-4 border-current ml-4 space-y-6">
            {data.map((item: any, i: number) => (
                <div key={i} className="relative pl-6">
                    <div className="absolute w-4 h-4 bg-current rounded-full -left-2 top-1 border-2 border-white" />
                    <div className="font-black uppercase tracking-widest opacity-60 text-xs">{item.date}</div>
                    <div className="font-bold mt-1">{item.event}</div>
                </div>
            ))}
        </div>
    </div>
);

// 4. Vocab
const VocabWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6">📖 Vocabulary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.map((v: any, i: number) => (
                <div key={i} className="border-2 border-current p-4 space-y-2">
                    <div className="font-black text-xl text-blue-500">{v.word}</div>
                    <div className="font-bold opacity-80">{v.def}</div>
                    <div className="text-sm italic opacity-60">Ex: "{v.ex}"</div>
                </div>
            ))}
        </div>
    </div>
);

// 5. Pros & Cons
const ProsConsWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6">⚖️ Pros & Cons</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <h4 className="font-black uppercase text-green-500 bg-green-100 p-2 text-center border-2 border-current text-black">Pros</h4>
                <ul className="list-disc pl-5 space-y-2 font-bold">
                    {data.pros?.map((p: string, i: number) => <li key={i}>{p}</li>)}
                </ul>
            </div>
            <div className="space-y-4">
                <h4 className="font-black uppercase text-red-500 bg-red-100 p-2 text-center border-2 border-current text-black">Cons</h4>
                <ul className="list-disc pl-5 space-y-2 font-bold">
                    {data.cons?.map((c: string, i: number) => <li key={i}>{c}</li>)}
                </ul>
            </div>
        </div>
    </div>
);

// 6. Stepper
const StepperWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6">🚶 Step-by-Step</h3>
        <div className="space-y-4">
            {data.map((s: any, i: number) => (
                <div key={i} className="flex items-start gap-4 p-4 border-2 border-current">
                    <div className="text-3xl font-black text-blue-500 shrink-0">{s.step}</div>
                    <div className="font-bold mt-1">{s.instruction}</div>
                </div>
            ))}
        </div>
    </div>
);

// 7. Mnemonics
const MnemonicsWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6 text-purple-500">🧠 Mnemonics</h3>
        <div className="space-y-6">
            {data.map((m: any, i: number) => (
                <div key={i} className="relative">
                    <div className="font-bold opacity-60 uppercase text-xs mb-1">{m.concept}</div>
                    <div className="text-xl font-black bg-purple-100 text-purple-900 border-2 border-purple-900 p-4">{m.mnemonic}</div>
                </div>
            ))}
        </div>
    </div>
);

// 8. Fill in Blank
const FillBlankWidget = ({ data, baseClass }: any) => {
    const [answers, setAnswers] = useState<Record<number, string>>({});
    return (
        <div className={baseClass}>
            <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6 text-blue-500">✍️ Fill in the Blanks</h3>
            <div className="space-y-6">
                {data.map((item: any, i: number) => {
                    const sentenceParts = item.sentence.split('___');
                    const isCorrect = answers[i]?.trim().toLowerCase() === item.answer.toLowerCase();
                    return (
                        <div key={i} className="font-bold leading-relaxed">
                            {sentenceParts[0]}
                            <input 
                                type="text"
                                className={`mx-2 text-center border-b-4 outline-none bg-transparent ${isCorrect ? 'border-green-500 text-green-500' : 'border-current'}`}
                                value={answers[i] || ''}
                                onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })}
                                placeholder="?"
                                style={{ width: `${Math.max(item.answer.length * 15, 60)}px` }}
                            />
                            {sentenceParts[1]}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// 9. Debate
const DebateWidget = ({ data, baseClass }: any) => (
    <div className={`${baseClass} bg-blue-50 text-black border-black shadow-[8px_8px_0px_#000]`}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-black pb-2 mb-6 text-blue-600">🗣️ Debate: {data.topic}</h3>
        <div className="flex justify-between font-black uppercase border-b-2 border-black pb-4 mb-4">
            <div className="text-red-600">Side A: {data.sideA}</div>
            <div className="text-blue-600">Side B: {data.sideB}</div>
        </div>
        <div className="space-y-4">
            {data.arguments?.map((arg: any, i: number) => (
                <div key={i} className={`flex ${arg.side === "A" ? 'justify-start' : 'justify-end'}`}>
                    <div className={`p-4 border-4 border-black font-bold max-w-[80%] ${arg.side === "A" ? 'bg-red-100 shadow-[4px_4px_0px_#000]' : 'bg-blue-100 shadow-[-4px_4px_0px_#000]'}`}>
                        {arg.text}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// 10. Checklist
const ChecklistWidget = ({ data, baseClass }: any) => {
    const [checked, setChecked] = useState<Record<number, boolean>>({});
    return (
        <div className={baseClass}>
            <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6 text-green-500">✅ Action Checklist</h3>
            <div className="space-y-3">
                {data.map((c: any, i: number) => (
                    <label key={i} className="flex items-center gap-4 cursor-pointer p-4 border-2 border-current hover:bg-zinc-100 hover:text-black transition">
                        <input 
                            type="checkbox"
                            className="w-6 h-6 border-4 border-current"
                            checked={checked[i] || false}
                            onChange={() => setChecked({ ...checked, [i]: !checked[i] })}
                        />
                        <span className={`font-bold transition ${checked[i] ? 'line-through opacity-50' : ''}`}>{c.task}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

// 11. Matching Game
const MatchingWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6">🔗 Concept Matches</h3>
        <div className="grid grid-cols-2 gap-4 font-bold">
            <div className="uppercase tracking-widest opacity-60 text-xs text-center border-b-2 border-current pb-2">Concept</div>
            <div className="uppercase tracking-widest opacity-60 text-xs text-center border-b-2 border-current pb-2">Definition</div>
            {data.map((m: any, i: number) => (
                <React.Fragment key={i}>
                    <div className="p-3 border-2 border-current flex items-center justify-center text-center bg-blue-50 text-blue-900 shadow-sm">{m.left}</div>
                    <div className="p-3 border-2 border-current flex items-center justify-center text-center bg-yellow-50 text-yellow-900 shadow-sm">{m.right}</div>
                </React.Fragment>
            ))}
        </div>
    </div>
);

// 12. Code Review
const CodeReviewWidget = ({ data, baseClass }: any) => (
    <div className={`${baseClass} bg-zinc-900 text-green-400 border-white font-mono`}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-white pb-2 mb-6 text-white w-full">💻 Code Review</h3>
        <div className="space-y-6">
            {data.map((c: any, i: number) => (
                <div key={i} className="border-l-4 border-red-500 pl-4 space-y-2 bg-black p-4">
                    <pre className="text-sm whitespace-pre-wrap">{c.code}</pre>
                    <div className="text-red-400 font-bold mt-2">Issue: {c.issue}</div>
                    <div className="text-green-400 font-bold">Fix: {c.fix}</div>
                </div>
            ))}
        </div>
    </div>
);

// 13. Scenario
const ScenarioWidget = ({ data, baseClass }: any) => (
    <div className={`${baseClass} bg-purple-50 text-black border-black`}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-black pb-2 mb-6 text-purple-600">🎭 Scenario</h3>
        <div className="font-bold text-lg leading-relaxed mb-6 italic border-l-4 border-purple-500 pl-4 py-2">{data.context}</div>
        <div className="space-y-3">
            {data.options?.map((opt: string, i: number) => (
                <div key={i} className="p-4 border-2 border-black font-bold uppercase tracking-widest hover:bg-purple-600 hover:text-white transition cursor-pointer">
                    &gt; {opt}
                </div>
            ))}
        </div>
    </div>
);

// 14. Equation
const EquationWidget = ({ data, baseClass }: any) => (
    <div className={`${baseClass} bg-blue-900 text-white border-blue-400`}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-blue-400 pb-2 mb-6">🧮 Equation breakdown</h3>
        <div className="text-4xl font-black text-center my-8 py-8 border-y-2 border-blue-400 border-dashed tracking-widest">{data.math}</div>
        <div className="font-bold p-4 bg-blue-950 border-2 border-blue-400 leading-relaxed text-lg">{data.explanation}</div>
    </div>
);

// 15. Study Plan
const StudyPlanWidget = ({ data, baseClass }: any) => (
    <div className={baseClass}>
        <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-current pb-2 mb-6 text-yellow-500">📅 Study Plan</h3>
        <div className="space-y-4">
            {data.map((d: any, i: number) => (
                <div key={i} className="flex flex-col md:flex-row border-2 border-current">
                    <div className="bg-yellow-400 text-black p-4 font-black uppercase md:w-32 flex shrink-0 items-center justify-center">{d.day}</div>
                    <div className="p-4 font-bold md:flex-1">{d.topic}</div>
                </div>
            ))}
        </div>
    </div>
);

// 16. Mindmap
const MindmapWidget = ({ data, baseClass }: any) => {
    const [openBranches, setOpenBranches] = useState<Record<number, boolean>>({});

    const toggleBranch = (i: number) => {
        setOpenBranches(prev => ({ ...prev, [i]: !prev[i] }));
    };

    return (
        <div className={`${baseClass} flex flex-col items-center bg-gray-100 text-black border-black pb-12`}>
            <h3 className="text-xl font-black uppercase tracking-widest border-b-4 border-black pb-2 mb-6 w-full text-left">🕸️ Concept Map</h3>
            
            <div className="w-full flex items-center justify-center p-8">
                <div className="border-4 border-black px-8 py-6 bg-white font-black text-2xl uppercase tracking-widest text-center shadow-[8px_8px_0px_#000] z-10 hover:bg-yellow-100 transition cursor-default">
                    {data.core}
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full mt-4 px-4">
                {data.branches?.map((b: any, i: number) => (
                    <div 
                        key={i} 
                        onClick={() => toggleBranch(i)}
                        className={`border-4 border-black p-4 bg-white relative cursor-pointer hover:-translate-y-1 hover:shadow-[4px_4px_0px_#000] transition-all duration-300 ${openBranches[i] ? 'shadow-[4px_4px_0px_#000]' : 'shadow-none'}`}
                    >
                        <div className="absolute -top-4 left-4 bg-black text-white text-xs font-black px-3 py-1.5 uppercase shadow-[2px_2px_0px_rgba(0,0,0,0.5)]">
                            {b.concept}
                        </div>
                        <div className={`mt-4 overflow-hidden transition-all duration-500 ${openBranches[i] ? 'max-h-96 opacity-100' : 'max-h-20 opacity-80 line-clamp-3'}`}>
                            <div className="font-bold text-sm leading-relaxed">{b.details}</div>
                        </div>
                        {!openBranches[i] && <div className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-2 pt-2 border-t-2 border-dashed border-gray-300 text-center">Click to expand</div>}
                    </div>
                ))}
            </div>
        </div>
    );
};
