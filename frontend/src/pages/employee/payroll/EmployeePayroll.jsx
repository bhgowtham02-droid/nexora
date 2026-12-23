
import React, { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  CalendarDays,
  Download,
  FileText,
  CheckCircle2,
  Clock3,
  Building2,
  CreditCard,
  X,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import { getMyPayroll } from "../../../services/api";
import "./EmployeePayroll.css";

export default function EmployeePayroll() {
  const [payroll, setPayroll] = useState([]);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyPayroll();

      if (response.success) {
        setPayroll(response.payroll || []);
      } else {
        setError(response.message || "Unable to load payroll information.");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the payroll server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const money = (value = 0) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatMonth = (month, year) => {
    if (!month || !year) return "Unknown period";

    return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric"
    });
  };

  const sortedPayroll = useMemo(() => {
    return [...payroll].sort((a, b) => {
      return (
        Number(b.year) - Number(a.year) ||
        Number(b.month) - Number(a.month)
      );
    });
  }, [payroll]);

  const latestPayroll = sortedPayroll[0] || null;

  const paidCount = payroll.filter(
    (item) => item.paymentStatus === "Paid"
  ).length;

  const pendingCount = payroll.filter(
    (item) => item.paymentStatus === "Pending"
  ).length;

  const annualNet = payroll
    .filter((item) => Number(item.year) === Number(latestPayroll?.year))
    .reduce((total, item) => total + (Number(item.netSalary) || 0), 0);

  const downloadSlip = (item) => {
    const content = `
NEXORA
SMART HUMAN RESOURCE MANAGEMENT SYSTEM
EMPLOYEE SALARY SLIP

Salary Period: ${formatMonth(item.month, item.year)}
Payment Date: ${formatDate(item.paymentDate)}
Payment Reference: ${item.transactionReference || "Not provided"}

EARNINGS
Basic Salary: ${money(item.basicSalary)}
Allowances: ${money(item.allowances)}
Gross Salary: ${money(item.grossSalary)}

DEDUCTIONS
Total Deductions: ${money(item.deductions)}

NET SALARY: ${money(item.netSalary)}

PAYMENT INFORMATION
Payment Status: ${item.paymentStatus}
Payment Method: ${item.paymentMethod || "Not specified"}

This salary statement was generated from NEXORA payroll records.
    `;

    const blob = new Blob([content], {
      type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `NEXORA-Salary-Slip-${item.month}-${item.year}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="epay-page">
        <div className="epay-panel" style={{ textAlign: "center", padding: "50px" }}>
          <RefreshCw size={30} />
          <h2>Loading payroll information...</h2>
          <p>Please wait while we fetch your salary records.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="epay-page">
        <div className="epay-note">
          <AlertCircle size={22} />
          <div>
            <strong>Unable to load payroll</strong>
            <p>{error}</p>
            <button onClick={fetchPayroll} className="epay-download-btn">
              <RefreshCw size={15} /> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="epay-page">
      <div className="epay-heading">
        <div>
          <h1>My Payroll</h1>
          <p>View your salary information and payment history.</p>
        </div>

        <div className="epay-period">
          <CalendarDays size={17} />
          {latestPayroll
            ? `Latest: ${formatMonth(latestPayroll.month, latestPayroll.year)}`
            : "Payroll Information"}
        </div>
      </div>

      {latestPayroll ? (
        <>
          <div className="epay-welcome">
            <div>
              <span className="epay-eyebrow">MONTHLY COMPENSATION</span>
              <h2>Your salary at a glance</h2>
              <p>Your latest salary information from NEXORA.</p>

              <div className="epay-main-amount">
                {money(latestPayroll.netSalary)}
              </div>

              <span className="epay-paid-label">
                {latestPayroll.paymentStatus === "Paid" ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Clock3 size={15} />
                )}
                {latestPayroll.paymentStatus}
              </span>
            </div>

            <div className="epay-wallet-art">
              <Wallet size={76} strokeWidth={1.2} />
              <span>PAYROLL</span>
            </div>
          </div>

          <div className="epay-stat-grid">
            <div className="epay-stat-card">
              <div className="epay-stat-icon blue">
                <Wallet size={21} />
              </div>
              <span>Basic Salary</span>
              <h2>{money(latestPayroll.basicSalary)}</h2>
              <small>Latest monthly basic salary</small>
            </div>

            <div className="epay-stat-card">
              <div className="epay-stat-icon green">
                <Building2 size={21} />
              </div>
              <span>Allowances</span>
              <h2>{money(latestPayroll.allowances)}</h2>
              <small>Monthly allowances</small>
            </div>

            <div className="epay-stat-card">
              <div className="epay-stat-icon orange">
                <CreditCard size={21} />
              </div>
              <span>Total Deductions</span>
              <h2>{money(latestPayroll.deductions)}</h2>
              <small>Monthly deductions</small>
            </div>

            <div className="epay-stat-card">
              <div className="epay-stat-icon purple">
                <TrendingUp size={21} />
              </div>
              <span>Annual Net Salary</span>
              <h2>{money(annualNet)}</h2>
              <small>
                Recorded total for {latestPayroll.year}
              </small>
            </div>
          </div>

          <div className="epay-content-grid">
            <section className="epay-panel">
              <div className="epay-panel-heading">
                <div>
                  <h2>Salary Breakdown</h2>
                  <p>
                    {formatMonth(
                      latestPayroll.month,
                      latestPayroll.year
                    )}
                  </p>
                </div>

                <span className="epay-month-tag">Monthly</span>
              </div>

              <div className="epay-breakdown">
                <div className="epay-breakdown-title">
                  <strong>Earnings</strong>
                  <strong>{money(latestPayroll.grossSalary)}</strong>
                </div>

                <div className="epay-breakdown-row">
                  <span>Basic Salary</span>
                  <strong>{money(latestPayroll.basicSalary)}</strong>
                </div>

                <div className="epay-breakdown-row">
                  <span>Allowances</span>
                  <strong>{money(latestPayroll.allowances)}</strong>
                </div>

                <div className="epay-breakdown-title deductions-title">
                  <strong>Deductions</strong>
                  <strong>{money(latestPayroll.deductions)}</strong>
                </div>

                <div className="epay-breakdown-row">
                  <span>Total Deductions</span>
                  <strong>{money(latestPayroll.deductions)}</strong>
                </div>

                <div className="epay-net-row">
                  <span>Net Salary</span>
                  <strong>{money(latestPayroll.netSalary)}</strong>
                </div>
              </div>
            </section>

            <section className="epay-panel">
              <div className="epay-panel-heading">
                <div>
                  <h2>Payment Information</h2>
                  <p>Your payroll payment details</p>
                </div>

                <div className="epay-payment-icon">
                  <CreditCard size={21} />
                </div>
              </div>

              <div className="epay-payment-details">
                <div>
                  <span>Payment Method</span>
                  <strong>
                    {latestPayroll.paymentMethod || "Not specified"}
                  </strong>
                </div>

                <div>
                  <span>Payment Frequency</span>
                  <strong>Monthly</strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong
                    className={
                      latestPayroll.paymentStatus === "Paid"
                        ? "epay-paid-text"
                        : ""
                    }
                  >
                    {latestPayroll.paymentStatus === "Paid" ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <Clock3 size={15} />
                    )}
                    {latestPayroll.paymentStatus}
                  </strong>
                </div>

                <div>
                  <span>Payment Date</span>
                  <strong>{formatDate(latestPayroll.paymentDate)}</strong>
                </div>
              </div>

              <div className="epay-security-note">
                <CheckCircle2 size={17} />
                <span>
                  Your payroll information is retrieved securely from your
                  employee account.
                </span>
              </div>
            </section>
          </div>
        </>
      ) : (
        <div className="epay-panel" style={{ textAlign: "center", padding: "45px 20px" }}>
          <Wallet size={42} />
          <h2>No payroll records found</h2>
          <p>
            Your salary information will appear here once the administrator
            generates your payroll.
          </p>
        </div>
      )}

      <section className="epay-history">
        <div className="epay-history-heading">
          <div>
            <h2>Salary Payment History</h2>
            <p>Review your previous salary payments and slips.</p>
          </div>

          <span className="epay-record-count">
            {payroll.length} Records
          </span>
        </div>

        <div className="epay-table-wrap">
          <table className="epay-table">
            <thead>
              <tr>
                <th>Salary Month</th>
                <th>Payment Date</th>
                <th>Reference ID</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Salary Slip</th>
              </tr>
            </thead>

            <tbody>
              {sortedPayroll.length > 0 ? (
                sortedPayroll.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>
                        {formatMonth(item.month, item.year)}
                      </strong>
                    </td>

                    <td>{formatDate(item.paymentDate)}</td>

                    <td className="epay-reference">
                      {item.transactionReference || "—"}
                    </td>

                    <td>
                      <strong>{money(item.netSalary)}</strong>
                    </td>

                    <td>
                      <span className="epay-status">
                        {item.paymentStatus === "Paid" ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock3 size={13} />
                        )}
                        {item.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <button
                        className="epay-download-btn"
                        onClick={() => downloadSlip(item)}
                      >
                        <Download size={15} /> Download
                      </button>

                      <button
                        className="epay-view-btn"
                        onClick={() => setSelectedSlip(item)}
                        aria-label={`View ${formatMonth(item.month, item.year)} salary slip`}
                      >
                        <FileText size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "30px" }}>
                    No salary payment records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="epay-note">
        <Clock3 size={19} />
        <div>
          <strong>Payroll Information</strong>
          <p>
            Salary records displayed here are retrieved from the NEXORA
            backend. Payment status represents the status recorded by the
            administrator; it does not independently verify a bank transfer.
          </p>
        </div>
      </div>

      {selectedSlip && (
        <div
          className="epay-modal-overlay"
          onClick={() => setSelectedSlip(null)}
        >
          <div
            className="epay-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="epay-modal-heading">
              <div>
                <h2>Salary Slip</h2>
                <p>
                  {formatMonth(
                    selectedSlip.month,
                    selectedSlip.year
                  )}
                </p>
              </div>

              <button onClick={() => setSelectedSlip(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="epay-slip-brand">
              <Building2 size={25} />
              <div>
                <strong>NEXORA</strong>
                <span>Employee Salary Statement</span>
              </div>
            </div>

            <div className="epay-slip-info">
              <div>
                <span>Salary Period</span>
                <strong>
                  {formatMonth(selectedSlip.month, selectedSlip.year)}
                </strong>
              </div>

              <div>
                <span>Payment Date</span>
                <strong>{formatDate(selectedSlip.paymentDate)}</strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>
                  {selectedSlip.paymentMethod || "Not specified"}
                </strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong>{selectedSlip.paymentStatus}</strong>
              </div>
            </div>

            <div className="epay-slip-total">
              <span>Net Salary</span>
              <strong>{money(selectedSlip.netSalary)}</strong>
            </div>

            <button
              className="epay-primary-download"
              onClick={() => downloadSlip(selectedSlip)}
            >
              <Download size={17} /> Download Salary Slip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
