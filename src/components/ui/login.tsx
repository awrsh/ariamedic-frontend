"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const phoneSchema = z.object({
  phone: z
    .string()
    .min(10, { message: "شماره موبایل معتبر وارد کنید." })
    .refine((value) => {
      const digits = value
        .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .replace(/[\s-]/g, "");
      let phone = digits;
      if (phone.startsWith("+98")) phone = `0${phone.slice(3)}`;
      else if (phone.startsWith("0098")) phone = `0${phone.slice(4)}`;
      else if (phone.startsWith("98") && phone.length === 12)
        phone = `0${phone.slice(2)}`;
      else if (phone.startsWith("9") && phone.length === 10) phone = `0${phone}`;
      return /^09\d{9}$/.test(phone);
    }, { message: "شماره را به صورت ۰۹۱۲… وارد کنید." }),
});

const otpSchema = z.object({
  code: z
    .string()
    .length(6, { message: "کد ۶ رقمی را وارد کنید." })
    .regex(/^\d{6}$/, { message: "کد باید فقط عدد باشد." }),
});

type PhoneValues = z.infer<typeof phoneSchema>;
type OtpValues = z.infer<typeof otpSchema>;

interface AuthFormSplitScreenProps {
  logo: React.ReactNode;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  step: "phone" | "otp";
  phone: string;
  isNewUser?: boolean;
  onRequestOtp: (phone: string) => Promise<void>;
  onVerifyOtp: (code: string) => Promise<void>;
  onChangePhone: () => void;
  homeHref?: string;
}

/**
 * Split-screen auth form for phone OTP login / register.
 */
export function AuthFormSplitScreen({
  logo,
  title,
  description,
  imageSrc,
  imageAlt,
  step,
  phone,
  isNewUser,
  onRequestOtp,
  onVerifyOtp,
  onChangePhone,
  homeHref = "/",
}: AuthFormSplitScreenProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: "" },
  });

  React.useEffect(() => {
    if (step === "otp") {
      otpForm.reset({ code: "" });
    }
  }, [step, otpForm]);

  const submitPhone = async (data: PhoneValues) => {
    setIsLoading(true);
    try {
      await onRequestOtp(data.phone);
    } finally {
      setIsLoading(false);
    }
  };

  const submitOtp = async (data: OtpValues) => {
    setIsLoading(true);
    try {
      await onVerifyOtp(data.code);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { y: 16, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex overflow-hidden bg-background md:flex-row"
      dir="rtl"
    >
      <div className="flex h-full min-h-0 w-full flex-col items-center justify-center overflow-hidden px-5 py-6 sm:px-8 md:w-1/2 md:py-8">
        <div className="w-full max-w-md shrink-0">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-4 sm:gap-5"
          >
            <motion.div variants={itemVariants} className="mb-2">
              {logo}
            </motion.div>
            <motion.div variants={itemVariants} className="text-right">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </motion.div>

            {step === "phone" ? (
              <Form {...phoneForm}>
                <form
                  onSubmit={phoneForm.handleSubmit(submitPhone)}
                  className="space-y-4"
                >
                  <motion.div variants={itemVariants}>
                    <FormField
                      control={phoneForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>شماره موبایل</FormLabel>
                          <FormControl>
                            <Input
                              type="tel"
                              dir="ltr"
                              className="text-left"
                              placeholder="09121234567"
                              autoComplete="tel"
                              {...field}
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={isLoading}
                    >
                      {isLoading && (
                        <Loader2 className="ms-2 size-4 animate-spin" />
                      )}
                      دریافت کد تأیید
                    </Button>
                  </motion.div>
                </form>
              </Form>
            ) : (
              <Form {...otpForm}>
                <form
                  onSubmit={otpForm.handleSubmit(submitOtp)}
                  className="space-y-4"
                >
                  <motion.p
                    variants={itemVariants}
                    className="rounded-xl bg-muted/50 px-3 py-2 text-sm text-muted-foreground"
                  >
                    کد ۶ رقمی به{" "}
                    <span className="font-medium text-foreground" dir="ltr">
                      {phone}
                    </span>{" "}
                    ارسال شد
                    {isNewUser ? " — حساب جدید ساخته می‌شود." : "."}
                  </motion.p>

                  <motion.div variants={itemVariants}>
                    <FormField
                      control={otpForm.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>کد تأیید</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              className="text-left tracking-[0.35em]"
                              maxLength={6}
                              placeholder="------"
                              autoComplete="one-time-code"
                              {...field}
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={isLoading}
                    >
                      {isLoading && (
                        <Loader2 className="ms-2 size-4 animate-spin" />
                      )}
                      تأیید و ورود
                    </Button>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <button
                      type="button"
                      className="w-full text-sm text-muted-foreground hover:text-foreground"
                      onClick={onChangePhone}
                      disabled={isLoading}
                    >
                      تغییر شماره موبایل
                    </button>
                  </motion.div>
                </form>
              </Form>
            )}

            <motion.p
              variants={itemVariants}
              className="text-center text-sm text-muted-foreground"
            >
              <Link href={homeHref} className="font-medium text-primary hover:underline">
                بازگشت به فروشگاه
              </Link>
            </motion.p>
          </motion.div>
        </div>
      </div>

      <div className="relative hidden h-full min-h-0 w-1/2 overflow-hidden md:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 size-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-8 lg:p-10">
          <p className="text-sm font-medium text-white/80">آریا مدیکال</p>
          <p className="mt-2 max-w-sm text-xl font-semibold leading-snug text-white lg:text-2xl">
            ورود با شماره موبایل؛ سریع، امن و بدون رمز عبور
          </p>
        </div>
      </div>
    </div>
  );
}
