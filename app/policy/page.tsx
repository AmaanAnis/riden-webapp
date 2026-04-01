import {
  Shield,
  RotateCcw,
  XCircle,
  CheckCircle,
  Clock,
  MessageCircle,
  Package,
} from "lucide-react";

export const metadata = {
  title: "Return & Exchange Policy — Riden Books",
  description:
    "Learn about Riden Books return, exchange, and cancellation policy.",
};

export default function PolicyPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-10 border-b border-amber-900/20">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
            Riden Books
          </p>
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-7 h-7 text-amber-400" />
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Return & Exchange Policy
            </h1>
          </div>
          <p className="text-zinc-600 text-sm">Last updated: March 2026</p>
        </div>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Summary banner */}
        <div className="relative bg-amber-500/8 border border-amber-500/20 rounded-2xl p-5 ring-1 ring-inset ring-white/[0.03]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent rounded-t-2xl" />
          <p className="text-amber-100 font-semibold text-sm leading-relaxed">
            We want every customer to be happy with their purchase. Returns and
            exchanges are accepted only for{" "}
            <span className="text-amber-400">damaged or incorrect items</span>.
            All other sales are final. Please read below for full details.
          </p>
        </div>

        {/* Cancellations */}
        <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl overflow-hidden ring-1 ring-inset ring-white/[0.03]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
          <div className="p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-amber-100 mb-5">
              <Clock className="w-5 h-5 text-amber-400" />
              Order Cancellations
            </h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-amber-100 text-sm font-semibold">
                    Before dispatch — cancellation allowed
                  </p>
                  <p className="text-zinc-500 text-sm mt-1">
                    You may cancel your order within{" "}
                    <span className="text-amber-400">2 hours</span> of placing
                    it, as long as it has not been dispatched. Contact us
                    immediately on WhatsApp with your order number.
                  </p>
                </div>
              </div>
              <div className="h-px bg-amber-900/15" />
              <div className="flex gap-3">
                <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-amber-100 text-sm font-semibold">
                    After dispatch — cancellation not possible
                  </p>
                  <p className="text-zinc-500 text-sm mt-1">
                    Once your order has been picked up by our courier (PostEx),
                    it cannot be cancelled. You must receive the parcel first.
                    If there is an issue, contact us after delivery.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Guarantee */}
        <div className="relative bg-green-900/10 border border-green-700/25 rounded-2xl overflow-hidden ring-1 ring-inset ring-white/[0.03]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-green-400/20 to-transparent" />
          <div className="p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-amber-100 mb-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              Our Guarantee — No Returns Needed
            </h2>
            <p className="text-zinc-400 text-sm mb-5 leading-relaxed">
              We believe you should never have to go through the hassle of
              returning a parcel. If something is wrong with your order, we fix
              it — simply and fairly.
            </p>
            <div className="space-y-4">
              {[
                {
                  icon: "wrong",
                  title: "Received a different book?",
                  desc: "We will send you the correct book free of charge. You can keep the different one as well — no return required.",
                },
                {
                  icon: "missing",
                  title: "Received fewer books than ordered?",
                  desc: "We will dispatch the missing book(s) to you immediately at no cost. No need to return anything.",
                },
                {
                  icon: "damaged",
                  title: "Received a damaged book?",
                  desc: "We will send you a replacement copy free of charge. You do not need to return the damaged one.",
                },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 bg-black/20 rounded-xl p-4">
                  <div className="w-8 h-8 rounded-full bg-green-900/30 border border-green-700/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {item.icon === "wrong" && (
                      <RotateCcw className="w-4 h-4 text-green-400" />
                    )}
                    {item.icon === "missing" && (
                      <Package className="w-4 h-4 text-green-400" />
                    )}
                    {item.icon === "damaged" && (
                      <Shield className="w-4 h-4 text-green-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-amber-100 text-sm font-semibold mb-1">
                      {item.title}
                    </p>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 bg-black/30 border border-amber-900/15 rounded-xl p-4">
              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
                How to claim
              </p>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Contact us on WhatsApp within{" "}
                <span className="text-amber-400 font-semibold">48 hours</span>{" "}
                of delivery with your order number and a photo. We will resolve
                it the same day.
              </p>
            </div>
          </div>
        </div>

        {/* What we do not cover */}
        <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl overflow-hidden ring-1 ring-inset ring-white/[0.03]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
          <div className="p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-amber-100 mb-5">
              <XCircle className="w-5 h-5 text-red-400" />
              What We Do Not Cover
            </h2>
            <div className="space-y-3">
              {[
                "Change of mind or no longer needed",
                "You disliked the content of the book",
                "Ordered by mistake after dispatch",
                "Minor wear from normal handling during delivery",
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-3">
                  <XCircle className="w-4 h-4 text-red-400/60 flex-shrink-0 mt-0.5" />
                  <p className="text-zinc-600 text-sm">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How to request */}
        <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl overflow-hidden ring-1 ring-inset ring-white/[0.03]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
          <div className="p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-amber-100 mb-5">
              <MessageCircle className="w-5 h-5 text-amber-400" />
              How to Request a Return or Exchange
            </h2>
            <div className="space-y-4">
              {[
                {
                  step: "1",
                  title: "Contact us on WhatsApp",
                  desc: "Message us at +923713169155 within 48 hours of delivery.",
                },
                {
                  step: "2",
                  title: "Share your order number",
                  desc: "Provide your order number (found in your confirmation email).",
                },
                {
                  step: "3",
                  title: "Send photos",
                  desc: "Attach a clear photo of the damaged or incorrect item.",
                },
                {
                  step: "4",
                  title: "We review and respond",
                  desc: "We will review your request within 1 business day and let you know if it is approved.",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="w-7 h-7 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-400 text-xs font-black">
                      {item.step}
                    </span>
                  </div>
                  <div>
                    <p className="text-amber-100 text-sm font-semibold">
                      {item.title}
                    </p>
                    <p className="text-zinc-500 text-sm mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="text-center py-4">
          <p className="text-zinc-600 text-sm mb-4">
            Still have questions about our policy?
          </p>
          <a
            href="https://wa.me/923713169155"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-red-800 to-amber-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:from-red-700 hover:to-amber-500 transition shadow-lg shadow-red-900/30"
          >
            <MessageCircle className="w-4 h-4" />
            Contact us on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
