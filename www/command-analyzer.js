/* AGI Future shared command analyzer
 * Pure JavaScript: no DOM, browser storage, network, or platform APIs.
 * The same module can be imported by a future Windows host or test runner.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AGICommandAnalyzer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const RULES = [
    { intent: "coding", label: "برمجة وتطوير", skill: "code", keys: ["كود","برمج","برنامج","python","javascript","جافاسكربت","خطأ برمجي","تصحيح الكود","api","قاعدة بيانات","موقع إلكتروني"] },
    { intent: "app_design", label: "تصميم تطبيق", skill: "apps", keys: ["تطبيق","اندرويد","android","واجهة","شاشة","apk","ios","موبايل"] },
    { intent: "image_design", label: "تصميم بصري", skill: "img", keys: ["صورة","ارسم","رسم","شعار","لوجو","تصميم بصري","image","illustration"] },
    { intent: "video_editing", label: "إنتاج فيديو", skill: "vid", keys: ["فيديو","مونتاج","مقطع","ريلز","reels","video","تحرير فيديو"] },
    { intent: "research", label: "بحث وتحليل", skill: "res", keys: ["ابحث","بحث","حلل","حلّل","قارن","اشرح","مصادر","معلومات","research","analysis"] },
    { intent: "planning", label: "تخطيط", skill: "res", keys: ["خطة","خطط","جدول","رتب","نظم","نظّم","خطوات","roadmap","plan"] },
    { intent: "file_work", label: "التعامل مع الملفات", skill: "res", keys: ["ملف","pdf","word","excel","وثيقة","مستند","اقرأ الملف","لخص الملف","لخّص الملف"] }
  ];
  const HIGH_RISK = [
    ["delete", ["احذف","حذف","امسح","امسح نهائيا","إزالة نهائية","delete","remove permanently"]],
    ["payment", ["شراء","ادفع","دفع","حوّل المال","تحويل مالي","بطاقة ائتمان","purchase","pay","transfer money"]],
    ["external_message", ["ارسل","أرسل","ابعث","انشر","انشره","راسل","بريد إلكتروني","رسالة إلى","publish","send email","post publicly"]],
    ["credentials", ["كلمة مرور","كلمة السر","password","api key","مفتاح api","رمز التحقق","secret key"]]
  ];
  const EXECUTION = ["نفذ","نفّذ","شغل","شغّل","ثبت","ثبّت","حمّل","نزّل","افتح","عدّل النظام","run","execute","install","download","launch"];

  function includesAny(text, words) { return words.some(word => text.includes(word)); }
  function clean(value) { return String(value || "").trim(); }

  function analyze(input, availableSkills) {
    const raw = clean(input);
    const q = raw.toLowerCase();
    const skillsList = Array.isArray(availableSkills) ? availableSkills : [];
    let matches = RULES.filter(rule => includesAny(q, rule.keys));
    // Research verbs describe what the user wants done; topic words such as Python
    // or "programming" should not turn a research request into a coding task.
    const researchRequest = includesAny(q, ["ابحث","بحث","قارن","مقارنة","اشرح","فسر","وضّح","وضح","حلل","حلّل","مصادر","research","analysis","compare","explain"]);
    if (researchRequest) matches = matches.filter(x => x.intent !== "coding");
    // Planning words usually describe the requested output, not a second domain.
    if (matches.some(x => x.intent !== "planning")) matches = matches.filter(x => x.intent !== "planning");
    const intents = [...new Set(matches.map(x => x.intent))];
    const intent = intents.length > 1 ? "multi_intent" : (intents[0] || "general");
    const labels = [...new Set(matches.map(x => x.label))];
    const skillIds = [...new Set(matches.map(x => x.skill))];
    if (!skillIds.length) skillIds.push("res");
    const selected = skillsList.filter(s => skillIds.includes(s.id));
    const goal = raw
      ? (/(لخص|لخّص|اختصر|summari[sz]e)/i.test(q) ? "تلخيص المحتوى وتقديم أهم النقاط" :
         /(قارن|مقارنة|compare)/i.test(q) ? "مقارنة الخيارات وإبراز الفروقات" :
         /(اشرح|فسر|وضّح|وضح|explain)/i.test(q) ? "شرح الموضوع بصورة واضحة" :
         /(ابحث|بحث|research|مصادر)/i.test(q) ? "جمع معلومات موثوقة والإجابة عن الطلب" :
         /(أنشئ|انشئ|ابن|ابني|اصنع|صمم|صمّم|طور|طوّر|بناء|create|build|develop)/i.test(q) ? "إنشاء أو تطوير المطلوب وفق الشروط" :
         "فهم طلب المستخدم وتحديد النتيجة التي يريدها")
      : "لم يُكتب طلب بعد";

    const constraints = [];
    if (/(بدون|دون|لا تستخدم|من غير|offline|بدون إنترنت)/i.test(q)) constraints.push("تجنب الوسيلة أو القيد المذكور في الطلب");
    if (/(مجاني|ببلاش|بدون تكلفة|free|low.cost)/i.test(q)) constraints.push("مراعاة التكلفة المنخفضة أو المجانية");
    if (/(اندرويد|android|هاتف|موبايل)/i.test(q)) constraints.push("العمل على Android أو الهاتف");
    if (/(ويندوز|windows|exe)/i.test(q)) constraints.push("مراعاة توافق Windows");
    if (/(بالعربي|عربي|arabic)/i.test(q)) constraints.push("تقديم المخرجات باللغة العربية");
    if (/(خطوة واحدة|خطوة بخطوة|بالتدريج|step by step)/i.test(q)) constraints.push("شرح تدريجي خطوة بخطوة");

    let expectedOutput = "إجابة أو خطة عملية واضحة مرتبطة بالطلب";
    if (intent === "coding") expectedOutput = "كود قابل للمراجعة مع شرح التشغيل والاختبارات";
    else if (intent === "app_design") expectedOutput = "تصور للشاشات وتدفق الاستخدام ومكونات التطبيق";
    else if (intent === "image_design") expectedOutput = "وصف أو تصور بصري يطابق المواصفات";
    else if (intent === "video_editing") expectedOutput = "خطة مونتاج أو تسلسل مشاهد ومخرجات التصدير";
    else if (intent === "file_work") expectedOutput = "ملخص منظم للمحتوى مع الإشارة إلى مواضع المعلومات";
    else if (intent === "research") expectedOutput = "نتائج منظمة مع تمييز الحقائق عن الافتراضات والمصادر عند توفرها";
    else if (intent === "planning") expectedOutput = "خطة مرتبة بمراحل وخطوات ومخرجات قابلة للقياس";

    const riskFlags = [];
    for (const [type, words] of HIGH_RISK) if (includesAny(q, words)) riskFlags.push(type);
    const asksExecution = includesAny(q, EXECUTION);
    const requiresConfirmation = riskFlags.length > 0;
    const riskLevel = riskFlags.length ? "high" : asksExecution ? "medium" : "low";
    const missing = [];
    if (!raw) missing.push("ما المهمة التي تريد إنجازها؟");
    else if (/(تطبيق|موقع|برنامج)/i.test(q) && !/(اندرويد|android|ios|ويندوز|windows|ويب|موقع إلكتروني|desktop|هاتف)/i.test(q))
      missing.push("على أي منصة تريد أن يعمل التطبيق؟");
    else if (/(قارن|مقارنة)/i.test(q) && !/(بين|مع|و|versus|vs)/i.test(q))
      missing.push("ما الخيارات التي تريد مقارنتها؟");
    else if (raw.length < 18 && intent === "general")
      missing.push("ما النتيجة التي تتوقعها من هذه المهمة؟");

    const steps = [
      "تأكيد الهدف وفهم الشروط والمعلومات المتاحة.",
      "اختيار المهارات المناسبة وتجهيز المعلومات المطلوبة.",
      "تقسيم المهمة إلى خطوات صغيرة وتحديد المخرجات.",
      "مراجعة النتيجة والتحقق من مطابقتها للطلب."
    ];
    if (asksExecution || requiresConfirmation) steps.push("التوقف قبل أي إجراء فعلي وطلب موافقة صريحة عند الحاجة.");
    if (missing.length) steps.unshift("استكمال المعلومة الناقصة قبل اعتماد الخطة.");

    const complexity = raw.length > 240 || intents.length > 1 ? "مرتفع" : raw.length > 80 ? "متوسط" : "بسيط";
    const category = labels.join(" + ") || "طلب عام / يحتاج تصنيفاً أدق";
    const risks = [];
    if (riskFlags.length) risks.push("رُصد طلب قد يتضمن إجراءً حساساً (" + riskFlags.join("، ") + "). لا تنفّذ قبل مراجعة التفاصيل وموافقة المستخدم.");
    if (asksExecution) risks.push("الطلب يتضمن تنفيذ إجراء. المحلل يضع خطة فقط ولا يشغّل أوامر النظام أو يغيّر الملفات.");
    return {
      goal, intent, constraints, expected_output: expectedOutput,
      missing_information: missing, risk_level: riskLevel,
      risk_flags: riskFlags, skills: skillIds, steps,
      requires_confirmation: requiresConfirmation,
      category, chosen: selected, risks, complexity
    };
  }
  return { analyze, version: "1.0.0" };
});
