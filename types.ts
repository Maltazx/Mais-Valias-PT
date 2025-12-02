export interface SimulationData {
  acquisitionValue: number;
  acquisitionYear: number;
  acquisitionMonth: string;
  saleValue: number;
  saleYear: number;
  saleMonth: string;
  
  hasExpenses: boolean;
  expensesWorks: number;
  expensesIMT: number;
  expensesCommission: number;
  expensesOther: number;

  soldToState: boolean; // Venda ao Estado/Regiões Autónomas
  isHPP: 'yes' | 'less_than_12' | 'no'; // Habitação Própria Permanente
  reinvestInNewHome: boolean; // Pretende reinvestir noutra habitação
  reinvestValue: number;      // Valor a reinvestir
  
  reinvest: boolean; // Amortizar crédito
  amortizationValue: number; // Valor a amortizar
  
  isRetired: boolean; // Reformado ou > 65 anos
  selfBuilt: boolean; // Construída por si
  jointDeclaration: boolean; // Declaração conjunta
  
  annualIncome: number; // Rendimento Coletável
  
  hasStateSupport: boolean; // Apoio não reembolsável
  supportYear: number;
  supportMonth: string;
}

export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

// Generate years from 1950 to current year + 1
const currentYear = new Date().getFullYear();
export const YEARS = Array.from({ length: currentYear - 1950 + 2 }, (_, i) => currentYear + 1 - i);