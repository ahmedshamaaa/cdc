INSERT INTO stocks (name, description, current_price, last_update) VALUES
                                                                       ('ACME', 'ACME corp', 10.50, CURRENT_TIMESTAMP()),
                                                                       ('FOO', 'Foo inc', 5.00, CURRENT_TIMESTAMP()),
                                                                       ('BAR', 'Bar Ltd', 3.75, CURRENT_TIMESTAMP()),
                                                                       ('XYZ', 'XYZ Holdings', 12.30, CURRENT_TIMESTAMP()),
                                                                       ('MEGA', 'Mega Corp', 7.20, CURRENT_TIMESTAMP()),
                                                                       ('NOVA', 'Nova Systems', 15.10, CURRENT_TIMESTAMP()),
                                                                       ('ALPHA', 'Alpha Ltd', 8.40, CURRENT_TIMESTAMP()),
                                                                       ('OMEGA', 'Omega PLC', 6.60, CURRENT_TIMESTAMP()),
                                                                       ('BETA', 'Beta Industries', 9.90, CURRENT_TIMESTAMP()),
                                                                       ('DELTA', 'Delta Group', 11.25, CURRENT_TIMESTAMP());

INSERT INTO exchanges (name, description, live_in_market)
VALUES ('NYSE', 'New York Stock Exchange', false);
