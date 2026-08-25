"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Cross } from "lucide-react";
import { AuthFormSplitScreen } from "@/components/ui/login";
import { apiErrorMessage, useUser } from "@/context/UserContext";
import { useToast } from "@/context/ToastContext";

function safeNextPath(raw: string | null) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  if (raw.startsWith("/login")) return "/";
  return raw;
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const { authReady, isAuthenticated, isAdmin, requestOtp, verifyOtp } =
    useUser();
  const { showToast } = useToast();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    if (!authReady || !isAuthenticated) return;
    if (nextPath !== "/") {
      router.replace(nextPath);
      return;
    }
    router.replace(isAdmin ? "/admin" : "/account");
  }, [authReady, isAuthenticated, isAdmin, nextPath, router]);

  const handleRequestOtp = async (nextPhone: string) => {
    try {
      const result = await requestOtp(nextPhone);
      setPhone(result.phone || nextPhone);
      setIsNewUser(result.isNewUser);
      setStep("otp");
      showToast("کد تأیید ارسال شد");
    } catch (error) {
      showToast(apiErrorMessage(error), "error");
      throw error;
    }
  };

  const handleVerifyOtp = async (code: string) => {
    try {
      const user = await verifyOtp(phone, code);
      showToast(isNewUser ? "حساب شما ساخته شد" : "ورود موفق");
      const staff =
        user.role === "ADMIN" ||
        user.role === "SUPPORT" ||
        user.role === "ACCOUNTANT";
      if (nextPath !== "/") {
        router.replace(nextPath);
        return;
      }
      router.replace(staff ? "/admin" : "/account");
    } catch (error) {
      showToast(apiErrorMessage(error), "error");
      throw error;
    }
  };

  if (!authReady || isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        در حال انتقال...
      </div>
    );
  }

  return (
    <AuthFormSplitScreen
      logo={
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Cross className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-primary">
            آریا مدیکال
          </span>
        </Link>
      }
      title={step === "phone" ? "ورود / ثبت‌نام" : "کد تأیید"}
      description={
        step === "phone"
          ? "شماره موبایل خود را وارد کنید. اگر حساب ندارید، به‌صورت خودکار ساخته می‌شود."
          : "کد ۶ رقمی ارسال‌شده را وارد کنید."
      }
      imageSrc="/auth/login-hero.png"
      imageAlt="تجهیزات پزشکی آریا مدیکال"
      step={step}
      phone={phone}
      isNewUser={isNewUser}
      onRequestOtp={handleRequestOtp}
      onVerifyOtp={handleVerifyOtp}
      onChangePhone={() => {
        setStep("phone");
        setIsNewUser(false);
      }}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
          در حال بارگذاری...
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
