import React, { useEffect, useState } from "react";
import { CreditCard, DollarSign, Clock3 } from "lucide-react";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { paymentAPI } from "../../services/api";
import toast from "react-hot-toast";

interface PaymentItem {
  _id: string;
  type: string;
  amount: number;
  description: string;
  status: string;
  createdAt: string;
}

export const PaymentsPage: React.FC = () => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState(
    "Investor payment for advisory session",
  );
  const [type, setType] = useState("Invoice");
  const [history, setHistory] = useState<PaymentItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clientSecret, setClientSecret] = useState("");

  const loadHistory = async () => {
    try {
      const response = await paymentAPI.getHistory();
      setHistory(response.data);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to load payment history",
      );
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await paymentAPI.createIntent({
        amount: parsedAmount,
        type,
        description,
      });
      setClientSecret(response.data.clientSecret);
      toast.success("Payment intent created successfully");
      setAmount("");
      loadHistory();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to create payment intent",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-gray-600">
            Use the sandbox payment tool to record transactions and review
            payment history.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard size={20} className="text-primary-600" />
              <h2 className="text-lg font-medium text-gray-900">
                Create payment intent
              </h2>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            <form onSubmit={handleCreatePayment} className="space-y-4">
              <Input
                label="Amount (USD)"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={1}
                required
                fullWidth
              />
              <Input
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant={type === "Invoice" ? "primary" : "outline"}
                  fullWidth
                  onClick={() => setType("Invoice")}
                >
                  Invoice
                </Button>
                <Button
                  type="button"
                  variant={type === "Subscription" ? "primary" : "outline"}
                  fullWidth
                  onClick={() => setType("Subscription")}
                >
                  Subscription
                </Button>
              </div>
              <Button
                type="submit"
                leftIcon={<DollarSign size={18} />}
                isLoading={isProcessing}
                fullWidth
              >
                Create payment intent
              </Button>
            </form>
            {clientSecret && (
              <div className="rounded-xl border border-success-100 bg-success-50 p-4 text-sm text-success-900">
                <p className="font-semibold">Sandbox payment created</p>
                <p className="mt-2">
                  Client secret stored for testing. You can integrate Stripe
                  Elements next.
                </p>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock3 size={20} className="text-primary-600" />
              <h2 className="text-lg font-medium text-gray-900">
                Payment history
              </h2>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            {history.length === 0 ? (
              <div className="text-sm text-gray-500">
                No payments recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((payment) => (
                  <div
                    key={payment._id}
                    className="rounded-2xl border border-gray-200 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {payment.type}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {payment.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-semibold text-gray-900">
                          ${payment.amount.toFixed(2)}
                        </p>
                        <span className="text-xs text-success-700">
                          Recorded
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-gray-500 flex flex-wrap gap-2">
                      <span>
                        {new Date(payment.createdAt).toLocaleString()}
                      </span>
                      <span>{payment.status || "created"}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
