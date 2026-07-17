export type ExpenseGroup = {
  id: string;
  owner_id: string;
  name: string;
  currency: string;
  created_at: string;
};

export type NewExpenseGroup = {
  name: string;
  currency: string;
};
