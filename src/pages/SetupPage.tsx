import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BasicInfo } from "../components/BasicInfo";
import { Experience } from "../components/Experience";
import { getProfile } from "../services/profile-api";
import { profileFromApi } from "../utils/apiMappers";
import { useUser } from "../hooks/useUser";
import type { FormState, ValidationErrors } from "../types";

export function SetupPage() {
  const navigate = useNavigate();
  const user = useUser();
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState<FormState>({
    basicInfo: { fullName: "", email: "", username: "", institution: "" },
    experience: [],
  });

  const [errors] = useState<ValidationErrors>({
    basicInfo: {},
    experience: {},
  });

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
        // Fallback to user store data if profile fetch fails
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
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-50/30">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50/30 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-[1000px] bg-white/90 backdrop-blur-2xl border border-white/60 shadow-2xl rounded-[3rem] p-8 md:p-16">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-black text-primary-600 tracking-tight mb-3">
            Profile Setting
          </h1>
        </div>

        <div className="space-y-12">
          <BasicInfo
            data={formData.basicInfo}
            onChange={(info) => setFormData((prev) => ({ ...prev, basicInfo: info }))}
            errors={errors.basicInfo}
          />

          <Experience
            entries={formData.experience}
            onChange={(entries) => setFormData((prev) => ({ ...prev, experience: entries }))}
            errors={errors.experience}
          />

          <div className="flex justify-center pt-8 border-t border-primary-400/10">
            <button
              onClick={() => navigate("/dashboard")}
              className="px-12 py-4 bg-primary-600 text-white rounded-2xl font-bold text-lg hover:bg-primary-500 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:scale-95"
            >
              Save & Continue to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
