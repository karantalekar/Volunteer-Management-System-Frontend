"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { Banknote, BookOpen, CheckCircle2, CreditCard, Heart, Landmark, QrCode, Shield, Sprout, Stethoscope, Users } from "lucide-react"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppDispatch } from "@/lib/store/hooks"
import { createDonation } from "@/lib/store/slices/donationSlice"
import { toast } from "sonner"

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000]

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", desc: "Record as offline cash", icon: Banknote },
  { value: "credit_card", label: "Credit Card", desc: "Visa, Mastercard, RuPay", icon: CreditCard },
  { value: "debit_card", label: "Debit Card", desc: "Bank debit cards", icon: Landmark },
  { value: "upi", label: "UPI", desc: "PhonePe, GPay, Paytm", icon: QrCode },
] as const

type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"]

const IMPACTS = [
  { amount: "Rs 500", desc: "Books and stationery for 5 children", icon: BookOpen, color: "text-primary" },
  { amount: "Rs 1,000", desc: "One-day health awareness support", icon: Stethoscope, color: "text-brand-green" },
  { amount: "Rs 2,500", desc: "Digital literacy training for 10 youth", icon: Users, color: "text-brand-orange" },
  { amount: "Rs 5,000", desc: "50 saplings for a green drive", icon: Sprout, color: "text-emerald-600" },
]

const trustPoints = [
  "100% transparent fund utilization",
  "80G tax exemption certificate",
  "Monthly donor impact reports",
  "Direct program funding",
]

interface DonateForm {
  name: string
  email: string
  phone: string
  amount: string
  purpose: string
  panNumber?: string
  upiId?: string
  upiReference?: string
  cardholderName?: string
  cardNumber?: string
  cardExpiry?: string
  cardCvv?: string
  cashReceiptNumber?: string
  cashReceivedBy?: string
  cashCollectionDate?: string
}

function DonateContent() {
  const dispatch = useAppDispatch()
  const searchParams = useSearchParams()
  const presetAmount = searchParams.get("amount")
  const [selectedAmount, setSelectedAmount] = useState<number | null>(
    presetAmount ? parseInt(presetAmount) : null,
  )
  const [customAmount, setCustomAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi")
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DonateForm>({
    defaultValues: { purpose: "General Fund" },
  })

  const finalAmount = selectedAmount || parseInt(customAmount) || 0

  const buildPaymentMetadata = (data: DonateForm) => {
    const baseMetadata = {
      donorPhone: data.phone || "",
      panNumber: data.panNumber || "",
    }

    if (paymentMethod === "upi") {
      return {
        ...baseMetadata,
        upiId: data.upiId || "",
        upiReference: data.upiReference || "",
      }
    }

    if (paymentMethod === "credit_card" || paymentMethod === "debit_card") {
      return {
        ...baseMetadata,
        cardholderName: data.cardholderName || "",
        cardLast4: data.cardNumber?.replace(/\s/g, "").slice(-4) || "",
        cardExpiry: data.cardExpiry || "",
      }
    }

    return {
      ...baseMetadata,
      cashReceiptNumber: data.cashReceiptNumber || "",
      cashReceivedBy: data.cashReceivedBy || "",
      cashCollectionDate: data.cashCollectionDate || "",
    }
  }

  const validatePaymentDetails = (data: DonateForm) => {
    if (paymentMethod === "upi") {
      if (!data.upiId?.trim()) return "UPI ID is required"
      if (!/^[\w.-]+@[\w.-]+$/.test(data.upiId.trim())) return "Enter a valid UPI ID"
      if (!data.upiReference?.trim()) return "UPI transaction reference is required"
    }

    if (paymentMethod === "credit_card" || paymentMethod === "debit_card") {
      const cardNumber = data.cardNumber?.replace(/\s/g, "") || ""
      if (!data.cardholderName?.trim()) return "Cardholder name is required"
      if (!/^\d{12,19}$/.test(cardNumber)) return "Enter a valid card number"
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry || "")) return "Enter expiry as MM/YY"
      if (!/^\d{3,4}$/.test(data.cardCvv || "")) return "Enter a valid CVV"
    }

    if (paymentMethod === "cash") {
      if (!data.cashReceiptNumber?.trim()) return "Cash receipt number is required"
      if (!data.cashReceivedBy?.trim()) return "Received by is required"
      if (!data.cashCollectionDate) return "Collection date is required"
    }

    return null
  }

  const onSubmit = async (data: DonateForm) => {
    if (finalAmount < 100) {
      toast.error("Minimum donation amount is Rs 100")
      return
    }

    const paymentError = validatePaymentDetails(data)
    if (paymentError) {
      toast.error(paymentError)
      return
    }

    setLoading(true)
    try {
      const result = await dispatch(
        createDonation({
          donorName: data.name,
          donorEmail: data.email,
          amount: finalAmount,
          purpose: data.purpose,
          paymentMethod,
          metadata: buildPaymentMetadata(data),
        }),
      )

      if (createDonation.fulfilled.match(result)) {
        toast.success(
          `Thank you, ${data.name}! Your donation of Rs ${finalAmount.toLocaleString()} has been recorded.`,
        )
      } else {
        toast.error((result.payload as string) || "Donation failed")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="bg-primary text-primary-foreground py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8 items-center">
              <div className="animate-in fade-in slide-in-from-left-4 duration-700">
                <p className="text-sm font-semibold uppercase tracking-wider text-primary-foreground/70 mb-2">Donate with purpose</p>
                <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">Fund the next field action</h1>
                <p className="text-primary-foreground/80 max-w-xl text-lg leading-relaxed">
                  Your contribution helps us move faster: more books, more health camps, more green drives, and stronger volunteer support.
                </p>
              </div>
              <div className="relative min-h-[270px] overflow-hidden rounded-2xl border border-white/20 animate-in fade-in slide-in-from-right-4 duration-700">
                <img
                  src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80"
                  alt="Donation supplies for community outreach"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2 text-white">
                  {["Books", "Medicine", "Saplings"].map((item) => (
                    <div key={item} className="rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur-sm">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8">
              <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
                <h2 className="font-heading font-bold text-xl text-foreground mb-5">Donation Details</h2>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                  <div>
                    <Label className="mb-2 block">Select Amount</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setSelectedAmount(amt)
                            setCustomAmount("")
                          }}
                          className={`py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                            selectedAmount === amt
                              ? "border-primary bg-primary/5 text-primary shadow-sm"
                              : "border-border text-muted-foreground hover:-translate-y-0.5 hover:border-primary/50"
                          }`}
                        >
                          Rs {amt.toLocaleString()}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">Rs</span>
                      <Input
                        type="number"
                        placeholder="Enter custom amount"
                        className="pl-10"
                        value={customAmount}
                        onChange={(e) => {
                          setCustomAmount(e.target.value)
                          setSelectedAmount(null)
                        }}
                      />
                    </div>
                    {finalAmount > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Donating: <span className="font-semibold text-foreground">Rs {finalAmount.toLocaleString()}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" placeholder="Rahul Sharma" aria-invalid={!!errors.name} {...register("name", { required: "Name is required" })} />
                      {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" placeholder="you@email.com" aria-invalid={!!errors.email} {...register("email", { required: "Email is required" })} />
                      {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" placeholder="+91 98765 43210" {...register("phone")} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="panNumber">PAN Number (for 80G)</Label>
                      <Input id="panNumber" placeholder="ABCDE1234F" {...register("panNumber")} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="purpose">Purpose</Label>
                    <select id="purpose" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" {...register("purpose")}>
                      <option>General Fund</option>
                      <option>Education Program</option>
                      <option>Health Camps</option>
                      <option>Tree Plantation</option>
                      <option>Women Empowerment</option>
                    </select>
                  </div>

                  <div>
                    <Label className="mb-2 block">Payment Method</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PAYMENT_METHODS.map(({ value, label, desc, icon: Icon }) => {
                        const isSelected = paymentMethod === value

                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setPaymentMethod(value)}
                            className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-300 ${
                              isSelected
                                ? "border-primary bg-primary/5 shadow-sm"
                                : "border-border hover:-translate-y-0.5 hover:border-primary/40"
                            }`}
                          >
                            <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                              isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            }`}>
                              <Icon className="size-5" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-foreground">{label}</span>
                              <span className="mt-0.5 block text-xs text-muted-foreground">{desc}</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {paymentMethod === "upi" && (
                    <div className="rounded-xl border border-border bg-muted/30 p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <QrCode className="size-4 text-primary" />
                        <p className="text-sm font-semibold text-foreground">UPI Payment Details</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="upiId">UPI ID</Label>
                          <Input id="upiId" placeholder="name@upi" {...register("upiId")} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="upiReference">Transaction Reference</Label>
                          <Input id="upiReference" placeholder="UPI reference number" {...register("upiReference")} />
                        </div>
                      </div>
                    </div>
                  )}

                  {(paymentMethod === "credit_card" || paymentMethod === "debit_card") && (
                    <div className="rounded-xl border border-border bg-muted/30 p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <CreditCard className="size-4 text-primary" />
                        <p className="text-sm font-semibold text-foreground">
                          {paymentMethod === "credit_card" ? "Credit Card Details" : "Debit Card Details"}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="cardholderName">Cardholder Name</Label>
                          <Input id="cardholderName" placeholder="Name on card" {...register("cardholderName")} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input id="cardNumber" inputMode="numeric" placeholder="1234 5678 9012 3456" {...register("cardNumber")} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="cardExpiry">Expiry</Label>
                          <Input id="cardExpiry" placeholder="MM/YY" {...register("cardExpiry")} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="cardCvv">CVV</Label>
                          <Input id="cardCvv" type="password" inputMode="numeric" placeholder="123" {...register("cardCvv")} />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "cash" && (
                    <div className="rounded-xl border border-border bg-muted/30 p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <Banknote className="size-4 text-primary" />
                        <p className="text-sm font-semibold text-foreground">Cash Collection Details</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="cashReceiptNumber">Receipt Number</Label>
                          <Input id="cashReceiptNumber" placeholder="Receipt or voucher number" {...register("cashReceiptNumber")} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="cashReceivedBy">Received By</Label>
                          <Input id="cashReceivedBy" placeholder="Staff or volunteer name" {...register("cashReceivedBy")} />
                        </div>
                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                          <Label htmlFor="cashCollectionDate">Collection Date</Label>
                          <Input id="cashCollectionDate" type="date" {...register("cashCollectionDate")} />
                        </div>
                      </div>
                    </div>
                  )}

                  <Button type="submit" size="lg" className="w-full bg-primary" disabled={loading}>
                    <Heart data-icon="inline-start" className="fill-current" />
                    {loading ? "Processing..." : `Donate Rs ${finalAmount > 0 ? finalAmount.toLocaleString() : "..."}`}
                  </Button>

                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Shield className="size-3" />
                    <span>Secure donation record and transparent reporting</span>
                  </div>
                </form>
              </div>

              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="font-heading font-bold text-lg text-foreground mb-3">Your Impact</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    {IMPACTS.map(({ amount, desc, icon: Icon, color }) => (
                      <div key={amount} className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-sm">
                        <div className={`size-9 rounded-lg bg-muted flex items-center justify-center shrink-0 ${color}`}>
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">{amount}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-muted/50 rounded-xl p-5 border border-border">
                  <h4 className="font-heading font-semibold text-sm text-foreground mb-3">Why Donate to Us?</h4>
                  {trustPoints.map((item) => (
                    <div key={item} className="flex items-center gap-2 py-1.5">
                      <CheckCircle2 className="size-4 text-brand-green shrink-0" />
                      <span className="text-sm text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                  <p className="font-heading font-semibold text-foreground">Where funds go</p>
                  <div className="mt-4 grid gap-3">
                    {[
                      ["Education kits", "36%"],
                      ["Health outreach", "28%"],
                      ["Event logistics", "22%"],
                      ["Volunteer support", "14%"],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-semibold text-foreground">{value}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary" style={{ width: value }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default function DonatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DonateContent />
    </Suspense>
  )
}
