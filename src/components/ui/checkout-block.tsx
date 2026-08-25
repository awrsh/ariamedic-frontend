"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  CreditCard,
  Truck,
  Shield,
  MapPin,
  User,
  Mail,
  Phone,
  Lock,
  ShoppingBag,
  Check,
  ChevronRight,
  Percent,
  X,
  Wallet,
  Smartphone,
  Building2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/Skeleton";
import { SearchableSelect } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { mockUser, shippingMethods, paymentMethods } from "@/data/user";

interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
}

const provinces = [
  "تهران",
  "اصفهان",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "خوزستان",
  "مازندران",
  "گیلان",
];

function CheckoutSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <Card>
          <CardContent className="flex flex-col gap-4 p-6">
            <Skeleton className="h-6 w-32" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex flex-col gap-4 p-4">
            <Skeleton className="h-6 w-24" />
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CheckoutBlock() {
  const router = useRouter();
  const { items, subtotal, discount, clearCart } = useCart();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: mockUser.name,
    email: mockUser.email,
    phone: mockUser.phone,
    address: mockUser.addresses[0]?.address ?? "",
    city: mockUser.addresses[0]?.city ?? "",
    province: mockUser.addresses[0]?.province ?? "تهران",
    postalCode: mockUser.addresses[0]?.postalCode ?? "",
  });
  const [selectedPaymentType, setSelectedPaymentType] = useState("online");
  const [selectedShipping, setSelectedShipping] = useState("standard");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoading && items.length === 0) {
      router.replace("/cart");
    }
  }, [isLoading, items.length, router]);

  const shippingCost =
    shippingMethods.find((m) => m.id === selectedShipping)?.price ?? 45000;
  const promoDiscount = appliedPromo === "SAVE10" ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - promoDiscount - discount + shippingCost;

  const handleAddressChange = (field: keyof ShippingAddress, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
          shippingAddress.fullName &&
          shippingAddress.phone &&
          shippingAddress.address &&
          shippingAddress.city &&
          shippingAddress.province &&
          shippingAddress.postalCode
        );
      case 2:
        return !!selectedPaymentType;
      case 3:
        return agreeToTerms;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const applyPromo = () => {
    if (promoInput.trim().toUpperCase() === "SAVE10") {
      setAppliedPromo("SAVE10");
    }
  };

  const removePromo = () => {
    setAppliedPromo("");
    setPromoInput("");
  };

  const completeOrder = () => {
    if (!validateStep(3)) return;
    clearCart();
    showToast("سفارش شما با موفقیت ثبت شد!");
    router.push("/account/orders");
  };

  const paymentOptions = [
    {
      id: "online",
      name: "پرداخت آنلاین",
      description: "درگاه بانکی امن",
      icon: CreditCard,
      color: "text-primary",
    },
    {
      id: "cod",
      name: "پرداخت در محل",
      description: "پرداخت هنگام تحویل",
      icon: Wallet,
      color: "text-emerald-600",
    },
    {
      id: "wallet",
      name: "کیف پول",
      description: "استفاده از اعتبار حساب",
      icon: Smartphone,
      color: "text-blue-600",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex w-full flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-8 w-32" />
        </div>
        <CheckoutSkeleton />
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col items-start gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/cart")}
            className="flex items-center gap-1 ps-0"
          >
            <ChevronRight className="size-4" />
            بازگشت به سبد خرید
          </Button>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">تسویه حساب</h1>
            <p className="text-sm text-muted-foreground">خرید خود را با امنیت کامل تکمیل کنید</p>
          </div>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Shield className="size-3" />
          پرداخت امن
        </Badge>
      </div>

      <div className="flex items-center justify-start gap-4 py-2 sm:gap-6">
        {[
          { step: 1, label: "ارسال", icon: Truck },
          { step: 2, label: "پرداخت", icon: CreditCard },
          { step: 3, label: "بررسی", icon: Check },
        ].map(({ step, label, icon: Icon }, index) => (
          <div key={step} className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-full border-2 transition-colors",
                  currentStep >= step
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                )}
              >
                {currentStep > step ? <Check className="size-4" /> : <Icon className="size-4" />}
              </div>
              <span
                className={cn(
                  "hidden text-sm font-medium sm:block",
                  currentStep >= step ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </div>
            {index < 2 && (
              <div className={cn("h-0.5 w-8", currentStep > step ? "bg-primary" : "bg-border")} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <MapPin className="size-5" />
                  اطلاعات ارسال
                </h2>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <Label htmlFor="fullName">نام و نام خانوادگی *</Label>
                    <Input
                      id="fullName"
                      size="lg"
                      placeholder="مریم رضایی"
                      value={shippingAddress.fullName}
                      onChange={(e) => handleAddressChange("fullName", e.target.value)}
                      leftIcon={<User className="size-4" />}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="email">ایمیل</Label>
                    <Input
                      id="email"
                      size="lg"
                      type="email"
                      placeholder="example@email.com"
                      value={shippingAddress.email}
                      onChange={(e) => handleAddressChange("email", e.target.value)}
                      leftIcon={<Mail className="size-4" />}
                      dir="ltr"
                      className="text-left"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="phone">شماره تماس *</Label>
                    <Input
                      id="phone"
                      size="lg"
                      type="tel"
                      placeholder="۰۹۱۲۱۲۳۴۵۶۷"
                      value={shippingAddress.phone}
                      onChange={(e) => handleAddressChange("phone", e.target.value)}
                      leftIcon={<Phone className="size-4" />}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="address">آدرس کامل *</Label>
                  <Input
                    id="address"
                    size="lg"
                    placeholder="خیابان، کوچه، پلاک، واحد"
                    value={shippingAddress.address}
                    onChange={(e) => handleAddressChange("address", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="city">شهر *</Label>
                    <Input
                      id="city"
                      size="lg"
                      placeholder="تهران"
                      value={shippingAddress.city}
                      onChange={(e) => handleAddressChange("city", e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>استان *</Label>
                    <SearchableSelect
                      size="lg"
                      value={shippingAddress.province}
                      onValueChange={(value) => handleAddressChange("province", value)}
                      placeholder="انتخاب استان"
                      options={provinces.map((p) => ({ value: p, label: p }))}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="postalCode">کد پستی *</Label>
                    <Input
                      id="postalCode"
                      size="lg"
                      placeholder="۱۲۳۴۵۶۷۸۹۰"
                      value={shippingAddress.postalCode}
                      onChange={(e) => handleAddressChange("postalCode", e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t pt-4">
                  <Label>روش ارسال</Label>
                  <div className="flex flex-col gap-3">
                    {shippingMethods.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        className={cn(
                          "rounded-xl border p-3 text-right transition-colors",
                          selectedShipping === method.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-accent"
                        )}
                        onClick={() => setSelectedShipping(method.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "size-4 rounded-full border-2",
                                selectedShipping === method.id
                                  ? "border-primary bg-primary"
                                  : "border-border"
                              )}
                            />
                            <div>
                              <div className="font-medium">{method.name}</div>
                              <div className="text-sm text-muted-foreground">{method.duration}</div>
                            </div>
                          </div>
                          <div className="font-semibold">
                            {method.price === 0 ? "رایگان" : formatPrice(method.price)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={nextStep} disabled={!validateStep(1)} className="ms-auto" size="lg">
                  ادامه به پرداخت
                </Button>
              </CardFooter>
            </Card>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <CreditCard className="size-5" />
                  روش پرداخت
                </h2>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {paymentOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedPaymentType(option.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border-2 p-4 text-right transition-colors",
                        selectedPaymentType === option.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <option.icon className={cn("size-5 shrink-0", option.color)} />
                      <div>
                        <div className="font-medium">{option.name}</div>
                        <div className="text-xs text-muted-foreground">{option.description}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {selectedPaymentType === "online" && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                    <div className="flex items-start gap-3">
                      <Building2 className="mt-0.5 size-5 text-blue-800" />
                      <div>
                        <h4 className="font-medium text-blue-900">درگاه پرداخت آنلاین</h4>
                        <p className="mt-1 text-sm text-blue-700">
                          پس از تأیید سفارش، به درگاه بانکی امن هدایت می‌شوید.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPaymentType === "cod" && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <Wallet className="mt-0.5 size-5 text-emerald-600" />
                      <div>
                        <h4 className="font-medium text-emerald-900">پرداخت در محل</h4>
                        <p className="mt-1 text-sm text-emerald-700">
                          مبلغ سفارش هنگام تحویل درب منزل دریافت می‌شود.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPaymentType === "wallet" && (
                  <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 size-5 text-purple-600" />
                      <div>
                        <h4 className="font-medium text-purple-900">کیف پول</h4>
                        <p className="mt-1 text-sm text-purple-700">
                          موجودی کیف پول: {formatPrice(mockUser.walletBalance)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" size="lg" onClick={prevStep} className="flex items-center gap-2">
                  <ChevronRight className="size-4" />
                  بازگشت
                </Button>
                <Button onClick={nextStep} disabled={!validateStep(2)} size="lg">
                  بررسی سفارش
                </Button>
              </CardFooter>
            </Card>
          )}

          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <Check className="size-5" />
                  بررسی سفارش
                </h2>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <h3 className="font-medium">آدرس تحویل</h3>
                  <div className="rounded-xl bg-accent p-3 text-sm text-muted-foreground">
                    <p>{shippingAddress.fullName}</p>
                    <p>{shippingAddress.address}</p>
                    <p>
                      {shippingAddress.city}، {shippingAddress.province} — {shippingAddress.postalCode}
                    </p>
                    <p>{shippingAddress.phone}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-medium">روش پرداخت</h3>
                  <div className="rounded-xl bg-accent p-3 text-sm text-muted-foreground">
                    {paymentMethods.find((p) => p.id === selectedPaymentType)?.name ?? selectedPaymentType}
                  </div>
                </div>
                <div className="flex items-start gap-2 border-t pt-4">
                  <Checkbox
                    id="agreeTerms"
                    checked={agreeToTerms}
                    onCheckedChange={(checked) => setAgreeToTerms(checked === true)}
                  />
                  <Label htmlFor="agreeTerms" className="text-sm leading-relaxed">
                    با{" "}
                    <Link href="/terms" className="font-medium text-primary hover:underline">
                      قوانین و مقررات
                    </Link>{" "}
                    و{" "}
                    <Link href="/rules" className="font-medium text-primary hover:underline">
                      شرایط بازگشت کالا
                    </Link>{" "}
                    موافقم.
                  </Label>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" size="lg" onClick={prevStep} className="flex items-center gap-2">
                  <ChevronRight className="size-4" />
                  بازگشت
                </Button>
                <Button
                  disabled={!validateStep(3)}
                  size="lg"
                  onClick={completeOrder}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
                >
                  <Lock className="size-4" />
                  ثبت سفارش — {formatPrice(total)}
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <h3 className="flex items-center gap-2 font-semibold">
                <ShoppingBag className="size-4" />
                خلاصه سفارش
              </h3>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-4">
                {items.map((item) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <div key={item.product.id} className="flex gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-md">
                        <Image
                          src={item.product.images[0] ?? "/placeholder.png"}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                        <Badge size="sm" className="absolute -top-1 -left-1 min-w-5">
                          {item.quantity}
                        </Badge>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.product.name}</p>
                        <span className="text-sm font-semibold">{formatPrice(price)}</span>
                      </div>
                      <div className="text-sm font-semibold">{formatPrice(price * item.quantity)}</div>
                    </div>
                  );
                })}
              </div>

              {!appliedPromo && (
                <div className="flex gap-2">
                  <Input
                    placeholder="کد تخفیف (SAVE10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    size="sm"
                  />
                  <Button variant="outline" size="sm" onClick={applyPromo}>
                    اعمال
                  </Button>
                </div>
              )}

              {appliedPromo && (
                <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-3">
                  <div className="flex items-center gap-2">
                    <Percent className="size-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">{appliedPromo}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removePromo}
                    className="size-6 p-0 text-green-600 hover:text-green-800"
                  >
                    <X className="size-3" />
                  </Button>
                </div>
              )}

              <div className="flex flex-col gap-2 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span>جمع جزء</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>تخفیف</span>
                    <span>-{formatPrice(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>هزینه ارسال</span>
                  <span>{shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-lg font-semibold">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 text-sm">
                <Shield className="size-5 text-green-600" />
                <div>
                  <div className="font-medium">امن و رمزنگاری‌شده</div>
                  <div className="text-muted-foreground">اطلاعات شما با SSL محافظت می‌شود</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default CheckoutBlock;
export { CheckoutBlock as Checkout };
