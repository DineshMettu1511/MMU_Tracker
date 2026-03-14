import { useTranslation } from "react-i18next";

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();

  const changeLanguage = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem("mmu_lang", lang);
  };

  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      {t("language")}
      <select
        className="rounded-lg border border-slate-300 bg-white px-2 py-1"
        value={i18n.language}
        onChange={changeLanguage}
      >
        <option value="en">English</option>
        <option value="hi">हिंदी</option>
        <option value="te">తెలుగు</option>
        <option value="ta">தமிழ்</option>
        <option value="bn">বাংলা</option>
        <option value="mr">मराठी</option>
      </select>
    </label>
  );
};

export default LanguageSwitcher;
