import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BasicInfo } from "../components/BasicInfo";
import { Experience } from "../components/Experience";
import { SetupSuccess } from "../components/SetupSuccess";
import { getProfile, updateProfile } from "../services/profile-api";
import { profileFromApi, profileToApi } from "../utils/apiMappers";
import { useUser } from "../hooks/useUser";
import type { FormState, ValidationErrors } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Calendar as CalendarIcon, TriangleAlert, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import fullLogo from "../assets/logo/full_logo.svg";
import coinSvg from "../assets/coin.svg";
import { getWalletBalance } from "../services/wallet-api";

export function SetupPage() {
  const navigate = useNavigate();
  const user = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const [formData, setFormData] = useState<FormState>({
    basicInfo: { fullName: "", email: "", username: "", institution: "" },
    experience: [],
  });

  const [errors, setErrors] = useState<ValidationErrors>({
    basicInfo: {},
    experience: {},
  });
  
  const { data: balanceData } = useQuery({
    queryKey: ["walletBalance"],
    queryFn: getWalletBalance,
    refetchInterval: 30000,
  });
  const coins = balanceData?.availableBalance || 0;

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await getProfile();
        const profile = profileFromApi(raw);
        setFormData({
          basicInfo: {
            userId: profile.userId,
            fullName: profile.fullName || "",
            email: profile.email || "",
            username: profile.username || "",
            institution: profile.institution,
            avatarUrl: profile.avatarUrl,
            judgeLevel: profile.judgeLevel,
            debaterLevel: profile.debaterLevel,
          },
          experience: profile.tournamentEntries || [],
        });
      } catch {
        if (user) {
          setFormData(prev => ({
            ...prev,
            basicInfo: {
              ...prev.basicInfo,
              fullName: user.fullName,
              email: user.email,
              username: user.username,
            },
          }));
        }
      }
      setIsLoading(false);
    };
    load();
  }, [user]);

  // Handle Unsaved Changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges && step !== 3) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasChanges, step]);

  const handleNextStep = async () => {
    if (step === 1) {
      // Validate Basic Info
      const newErrors: Record<string, string> = {};
      if (!formData.basicInfo.fullName?.trim()) newErrors.fullName = "Full name is required";
      if (!formData.basicInfo.username?.trim()) newErrors.username = "Username is required";
      
      if (Object.keys(newErrors).length > 0) {
        setErrors(prev => ({ ...prev, basicInfo: newErrors }));
        return;
      }
      setErrors(prev => ({ ...prev, basicInfo: {} }));
      setStep(2);
    } else if (step === 2) {
      // Save all data and go to step 3
      setIsSaving(true);
      try {
        await updateProfile(profileToApi({
          ...formData.basicInfo,
          tournamentEntries: formData.experience
        }));
        setHasChanges(false);
        setStep(3);
      } catch (err) {
        console.error("Failed to save profile:", err);
        alert("Failed to save profile.");
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleSkip = () => {
    // Optionally alert them that experience is empty
    handleNextStep();
  };

  const handleDataChange = (data: Partial<FormState>) => {
    setFormData(prev => ({ ...prev, ...data }));
    setHasChanges(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-[#8C3A7A] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden">

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col pt-12 pb-24 items-center">
         <div className="w-full max-w-5xl px-4">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                  <div className="mb-10">
                    <h1 className="text-4xl font-black text-[#8C3A7A] tracking-tight mb-3">
                      1. Complete your profile
                    </h1>
                    <p className="text-gray-600 text-sm font-medium">
                      Establish your credentials in the intellectual forum. Your profile details define your authority during debates.
                    </p>
                  </div>
                  <BasicInfo
                    data={formData.basicInfo}
                    onChange={(info) => handleDataChange({ basicInfo: info })}
                    errors={errors.basicInfo}
                  />
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                  <div className="mb-10">
                    <h1 className="text-4xl font-black text-[#8C3A7A] tracking-tight mb-3">
                      2. Achievements & Merit
                    </h1>
                    <p className="text-gray-600 text-sm font-medium">
                      Your competitive history forms the foundation of your initial ranking. Be precise with your accolades.
                    </p>
                  </div>
                  <Experience
                    entries={formData.experience}
                    onChange={(entries) => handleDataChange({ experience: entries })}
                    errors={errors.experience}
                  />
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
                  <SetupSuccess
                    data={formData}
                    onFinish={() => navigate("/dashboard")}
                  />
                </motion.div>
              )}
            </AnimatePresence>
         </div>
      </div>

      {/* Bottom Action Bar */}
      {step < 3 && (
        <div className="fixed bottom-0 left-0 w-full bg-[#FCE7EF]/60 backdrop-blur-md border-t border-white p-4 px-8 flex justify-end items-center z-20">
          <div className="w-full max-w-5xl mx-auto flex justify-between items-center">
            {/* If we wanted a Back button, we'd add it here, but mockups just show Skip and Save */}
            <div className="flex gap-4 items-center w-full justify-end">
              {step === 2 && (
                <button
                  onClick={handleSkip}
                  className="px-6 py-3 text-[#8C3A7A] font-bold text-sm tracking-wide uppercase hover:opacity-80 transition-all"
                >
                  SKIP FOR NOW
                </button>
              )}
              <button
                onClick={handleNextStep}
                disabled={isSaving}
                className="px-6 py-3 bg-[#8C3A7A] text-white rounded-lg font-bold text-sm tracking-wide uppercase hover:bg-[#7a326a] transition-all shadow-md disabled:opacity-70 flex items-center gap-2"
              >
                {isSaving ? "SAVING..." : "SAVE & CONTINUE →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Modal */}
      <AnimatePresence>
        {showUnsavedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md relative"
            >
              <button
                onClick={() => setShowUnsavedModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
              <div className="text-[#8C3A7A] mb-4">
                <TriangleAlert size={32} />
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-3">Unsaved changes</h2>
              <p className="text-gray-600 mb-8 font-medium">
                You have unsaved changes to your personal profile. If you leave this page now, these updates will be permanently discarded.
              </p>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowUnsavedModal(false);
                    setHasChanges(false);
                    navigate("/dashboard");
                  }}
                  className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Leave without saving
                </button>
                <button
                  onClick={() => setShowUnsavedModal(false)}
                  className="px-6 py-3 bg-[#8C3A7A] text-white font-bold rounded-lg hover:bg-[#7a326a] transition-colors"
                >
                  Stay & Continue
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
