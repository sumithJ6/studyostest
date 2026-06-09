import { useState } from "react";
import { BookOpen, Upload, FileText, Search, BookMarked, Download } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import axios from "axios";

const MOCK_MATERIALS = [
  {
    id: "m1",
    subject: "Physics",
    title: "Class 12 - Electrostatics Revision",
    content: `Electrostatics deals with the study of forces, fields and potentials arising from static charges. 
1. Coulomb's Law: The electrostatic force between two point charges is directly proportional to the product of their magnitudes and inversely proportional to the square of the distance between them.
2. Electric Field: The space around a charge where its electrical effects can be felt. E = F/q.
3. Gauss's Law: The total electric flux out of a closed surface is equal to the charge enclosed divided by the permittivity.`,
  },
  {
    id: "m2",
    subject: "Chemistry",
    title: "Class 11 - Thermodynamics Basics",
    content: `Thermodynamics deals with the relations between heat and other forms of energy.
1. First Law: Energy can neither be created nor be destroyed. ΔU = q + w.
2. Enthalpy (H): It is the sum of internal energy and pressure-volume energy. H = U + PV.
3. Entropy (S): A measure of the degree of randomness or disorder in the system.
4. Gibbs Free Energy (G): G = H - TS. For a spontaneous process, ΔG < 0.`,
  },
  {
    id: "m3",
    subject: "Mathematics",
    title: "Class 10 - Quadratic Equations",
    content: `A quadratic equation in the variable x is an equation of the form ax^2 + bx + c = 0, where a, b, c are real numbers, a ≠ 0.
1. Roots: The values of x that satisfy the equation.
2. Discriminant: D = b^2 - 4ac.
3. Nature of Roots:
   - D > 0: Two distinct real roots.
   - D = 0: Two equal real roots.
   - D < 0: No real roots.
4. Quadratic Formula: x = (-b ± √D) / 2a.`,
  }
];

export default function StudyLibrary() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('library'); // 'library' | 'pdf'
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extractedPdfText, setExtractedPdfText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);

  // Filter materials based on query
  const filteredMaterials = MOCK_MATERIALS.filter(m => 
    m.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPdfFile(e.target.files[0]);
      setExtractedPdfText("");
    }
  };

  const extractText = async () => {
    if (!pdfFile) return;
    setIsExtracting(true);
    setExtractedPdfText("");
    const formData = new FormData();
    formData.append("pdfFile", pdfFile);
    try {
      const res = await axios.post("/api/extract-pdf", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setExtractedPdfText(res.data.text);
    } catch (err) {
      console.error(err);
      setExtractedPdfText("Error extracting text from PDF. Ensure the file is not corrupted or protected.");
    } finally {
      setIsExtracting(false);
    }
  };

  if (!user) return null;

  return (
    <div className={`p-8 max-w-6xl mx-auto space-y-8 flex-1 w-full overflow-y-auto ${user.theme === 'dark' ? 'text-white' : 'text-black'}`}>
      <div className={`flex justify-between items-center ${user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-black'} p-8 border-4 shadow-[8px_8px_0px_#000]`}>
        <div className="flex items-center gap-4">
          <BookMarked size={48} />
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">Study Library</h2>
            <p className="text-sm font-bold opacity-60 uppercase tracking-widest">Standardized Reference Material & Tools</p>
          </div>
        </div>
        
        <div className="flex border-4 border-black divide-x-4 divide-black shadow-[4px_4px_0px_#000]">
          <button 
            onClick={() => setActiveTab('library')}
            className={`px-6 py-3 font-black text-sm uppercase tracking-widest transition ${activeTab === 'library' ? (user.theme === 'dark' ? 'bg-white text-black' : 'bg-black text-white') : (user.theme === 'dark' ? 'bg-zinc-900 text-white' : 'bg-white text-black hover:bg-gray-200')}`}
          >
            Curriculum Text
          </button>
          <button 
            onClick={() => setActiveTab('pdf')}
            className={`px-6 py-3 font-black text-sm uppercase tracking-widest transition ${activeTab === 'pdf' ? (user.theme === 'dark' ? 'bg-white text-black' : 'bg-black text-white') : (user.theme === 'dark' ? 'bg-zinc-900 text-white' : 'bg-white text-black hover:bg-gray-200')}`}
          >
            PDF Extractor
          </button>
        </div>
      </div>

      {activeTab === 'library' && (
        <div className="flex flex-col md:flex-row gap-8 min-h-[500px]">
          {/* Material List */}
          <div className={`w-full md:w-1/3 ${user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-black'} border-4 shadow-[8px_8px_0px_#000] p-6 flex flex-col`}>
            <div className="relative mb-6">
              <Search className="absolute top-3.5 left-3 opacity-50" size={18} />
              <input 
                type="text" 
                placeholder="SEARCH REFERENCES..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 border-4 ${user.theme === 'dark' ? 'border-zinc-700 bg-zinc-900 text-white focus:bg-zinc-800' : 'border-black focus:bg-yellow-100'} font-bold uppercase focus:outline-none placeholder-opacity-30`}
              />
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 no-scrollbar">
              {filteredMaterials.map(m => (
                <button 
                  key={m.id}
                  onClick={() => setSelectedMaterial(m)}
                  className={`w-full text-left p-4 border-4 transition hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[4px_4px_0px_#000] ${selectedMaterial?.id === m.id ? (user.theme === 'dark' ? 'border-white bg-zinc-700' : 'border-black bg-yellow-100') : (user.theme === 'dark' ? 'border-zinc-700 bg-zinc-900' : 'border-black bg-white')}`}
                >
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">{m.subject}</div>
                  <div className="font-black leading-tight uppercase">{m.title}</div>
                </button>
              ))}
              {filteredMaterials.length === 0 && (
                 <div className="text-center font-bold opacity-50 p-4 border-4 border-dashed border-current">No matches found.</div>
              )}
            </div>
          </div>

          {/* Material Viewer */}
          <div className={`w-full md:w-2/3 ${user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-black'} border-4 shadow-[8px_8px_0px_#000] p-8 flex flex-col`}>
             {selectedMaterial ? (
                <>
                  <div className="mb-6 pb-6 border-b-4 border-current">
                     <span className={`inline-block px-3 py-1 text-xs font-black uppercase tracking-widest ${user.theme === 'dark' ? 'bg-zinc-700' : 'bg-black text-white'} mb-3`}>{selectedMaterial.subject} Reference</span>
                     <h3 className="text-4xl font-black uppercase tracking-tighter leading-none">{selectedMaterial.title}</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto no-scrollbar font-mono text-sm leading-relaxed whitespace-pre-wrap">
                     {selectedMaterial.content}
                  </div>
                </>
             ) : (
                <div className="flex-1 flex flex-col flex-1 items-center justify-center opacity-30 text-center font-black uppercase tracking-widest">
                   <BookOpen size={64} className="mb-4" />
                   <p>Select a subject on the left<br/>to begin reviewing curriculum text.</p>
                </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'pdf' && (
         <div className={`${user.theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-black'} border-4 shadow-[8px_8px_0px_#000] p-8 min-h-[500px] flex flex-col`}>
            <div className="mb-8">
               <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">PDF Personalization Tool</h3>
               <p className="font-bold opacity-60 uppercase text-sm">Convert offline PDF documents into plain text to ingest into your Ai Tutor or Notes.</p>
            </div>
            
            {/* Upload Area */}
            <div className={`border-4 border-dashed ${user.theme === 'dark' ? 'border-zinc-500 bg-zinc-900' : 'border-black bg-gray-50'} p-8 text-center flex flex-col items-center justify-center mb-8`}>
                <input 
                  type="file" 
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  id="pdf-upload"
                  className="hidden"
                />
                <label htmlFor="pdf-upload" className="cursor-pointer flex flex-col items-center">
                   <div className={`p-4 ${user.theme === 'dark' ? 'bg-zinc-800' : 'bg-white'} border-4 border-current rounded-full mb-4 shadow-[4px_4px_0px_rgba(0,0,0,0.2)] hover:scale-105 transition`}>
                      <Upload size={32} />
                   </div>
                   <span className="font-black text-lg uppercase tracking-widest">{pdfFile ? pdfFile.name : "Select a PDF File"}</span>
                   <span className="text-xs font-bold opacity-50 uppercase mt-2">{pdfFile ? "READY TO EXTRACT" : "CLICK TO BROWSE"}</span>
                </label>
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-4 border-t-4 border-b-4 border-current py-6 mb-8">
               <button 
                 onClick={extractText}
                 disabled={!pdfFile || isExtracting}
                 className={`px-8 py-4 font-black uppercase tracking-widest border-4 shadow-[4px_4px_0px_#000] flex items-center gap-3 transition 
                 ${!pdfFile ? 'opacity-50 cursor-not-allowed border-current bg-transparent' : 
                 (user.theme === 'dark' ? 'bg-white text-black border-white hover:-translate-y-1 hover:-translate-x-1' : 'bg-black text-white border-black hover:-translate-y-1 hover:-translate-x-1')}`}
               >
                 {isExtracting ? (
                    <>
                       <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-current"></div>
                       Parsing Document...
                    </>
                 ) : (
                    <>
                       <FileText size={20} />
                       Extract Text
                    </>
                 )}
               </button>
               {extractedPdfText && (
                  <div className="text-sm font-bold uppercase text-green-600 flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                     Extraction Complete
                  </div>
               )}
            </div>

            {/* Output Area */}
            {extractedPdfText && (
               <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-end mb-4">
                     <span className="text-xs font-black uppercase tracking-widest opacity-50">RAW TEXT OUTPUT</span>
                     <button 
                       onClick={() => navigator.clipboard.writeText(extractedPdfText)}
                       className="text-xs font-black uppercase hover:underline opacity-80"
                     >
                        COPY TO CLIPBOARD
                     </button>
                  </div>
                  <div className={`flex-1 p-6 border-4 ${user.theme === 'dark' ? 'border-zinc-700 bg-zinc-900' : 'border-black bg-white'} overflow-y-auto no-scrollbar font-mono text-sm leading-relaxed`} style={{ maxHeight: '400px' }}>
                     {extractedPdfText}
                  </div>
               </div>
            )}
            
         </div>
      )}
    </div>
  );
}
