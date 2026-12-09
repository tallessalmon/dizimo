-- Índices para relatórios e painel (filtros por data e comunidade). Não altera dados.
CREATE INDEX `Tithe_date_idx` ON `Tithe`(`date`);
CREATE INDEX `Tithe_community_idx` ON `Tithe`(`community`);
CREATE INDEX `Offertory_date_idx` ON `Offertory`(`date`);
CREATE INDEX `Offertory_community_idx` ON `Offertory`(`community`);
CREATE INDEX `Tithers_community_idx` ON `Tithers`(`community`);
