import {
  getBankAccount,
  InsufficientFundsError,
  SynchronizationFailedError,
  TransferFailedError,
} from '.';
import { random } from 'lodash';

jest.mock('lodash', () => ({
  random: jest.fn(),
}));

const mockedRandom = random as jest.MockedFunction<typeof random>;

describe('BankAccount', () => {
  // создать счёт с начальным балансом
  test('should create account with initial balance', () => {
    const startBalance = 100;
    const account = getBankAccount(startBalance);
    expect(account.getBalance()).toBe(100);
  });

  // выбрасывать InsufficientFundsError при выводе суммы больше баланса
  test('should throw InsufficientFundsError error when withdrawing more than balance', () => {
    const startBalance = 50;
    const withdrawValue = 60;
    const acc = getBankAccount(startBalance);
    expect(() => acc.withdraw(withdrawValue)).toThrow(InsufficientFundsError);
  });

  // выбрасывать ошибку при переводе суммы больше баланса
  test('should throw error when transferring more than balance', () => {
    const initSenderBalance = 40;
    const initReceiverBalance = 30;
    const amountToTransfer = 50;
    const startBalance = getBankAccount(initReceiverBalance); // получатель
    const transferValue = getBankAccount(initSenderBalance); // отправитель
    expect(() =>
      transferValue.transfer(amountToTransfer, startBalance),
    ).toThrow(InsufficientFundsError);
  });

  // выбрасывать ошибку при переводе на тот же счёт
  test('should throw error when transferring to the same account', () => {
    const initialBalance = 10; // начальный баланс счёта
    const transferAmount = 100; // сумма, которую пытаемся перевести

    const account = getBankAccount(initialBalance);
    expect(() => account.transfer(transferAmount, account)).toThrow(
      TransferFailedError,
    );
  });

  // зачислять деньги
  test('should deposit money', () => {
    const initialBalance = 100;
    const depositCount = 25; //сумма для депозита
    const account = getBankAccount(initialBalance);
    account.deposit(depositCount);
    expect(account.getBalance()).toBe(initialBalance + depositCount);
  });

  // списывать деньги
  test('should withdraw money', () => {
    const initialBalance = 100;
    const withdrawAmount = 40; // для снятия
    const account = getBankAccount(initialBalance);
    account.withdraw(withdrawAmount);
    expect(account.getBalance()).toBe(initialBalance - withdrawAmount);
  });

  // переводить деньги между счетами
  test('should transfer money', () => {
    const fromInitialBalance = 100; // баланс отправителя до перевода
    const toInitialBalance = 10; // баланс получателя до перевода
    const transferAmount = 25; // сумма перевода

    // создаём счета отправителя и получателя
    const fromSourceAccount = getBankAccount(fromInitialBalance);
    const toTargetAccount = getBankAccount(toInitialBalance);

    // выполняем перевод
    fromSourceAccount.transfer(transferAmount, toTargetAccount);

    // проверяем, что у отправителя деньги списались,
    // а у получателя зачислились
    expect(fromSourceAccount.getBalance()).toBe(
      fromInitialBalance - transferAmount,
    );
    expect(toTargetAccount.getBalance()).toBe(
      toInitialBalance + transferAmount,
    );
  });

  // fetchBalance должен вернуть число, если запрос не «упал»
  test('fetchBalance should return number in case if request did not failed', async () => {
    const initialBalance = 0;
    const randomBalance = 42; // баланс, который "вернёт" мок
    const successFlag = 1; // флаг успешности запроса (1 — успешно, 0 — ошибка)

    const account = getBankAccount(initialBalance);

    // имитируем поведение lodash.random:
    // 1-й вызов — случайный баланс,
    // 2-й — флаг статуса запроса
    mockedRandom
      .mockReturnValueOnce(randomBalance)
      .mockReturnValueOnce(successFlag);

    const value = await account.fetchBalance();

    // проверяем, что вернулся именно баланс, а не null
    expect(value).toBe(randomBalance);
  });

  // установить новый баланс, если fetchBalance вернул число
  test('should set new balance if fetchBalance returned number', async () => {
    const initialBalance = 5;
    const fetchedBalance = 77; // значение, которое вернёт fetchBalance
    const account = getBankAccount(initialBalance);

    const spy = jest
      .spyOn(account, 'fetchBalance')
      .mockResolvedValue(fetchedBalance);

    await account.synchronizeBalance();

    expect(account.getBalance()).toBe(fetchedBalance);
    expect(spy).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });

  // выбросить SynchronizationFailedError, если fetchBalance вернул null
  test('should throw SynchronizationFailedError if fetchBalance returned null', async () => {
    const initialBalance = 5;
    const account = getBankAccount(initialBalance);

    // подменяем fetchBalance, чтобы вернуть null (ошибка запроса)
    jest.spyOn(account, 'fetchBalance').mockResolvedValue(null);

    await expect(account.synchronizeBalance()).rejects.toThrow(
      SynchronizationFailedError,
    );
  });
});
