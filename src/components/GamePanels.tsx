import React, { useState } from 'react';
import {
  Backpack,
  BookOpen,
  CheckCircle2,
  Coins,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  INVENTORY_CAPACITY,
  ITEM_CATALOG,
  ItemCategory,
  SHOP_LISTINGS,
  ShopListing,
  VILLAGER_QUESTS,
  VillagerQuest,
} from '../game/gameData';

export type GamePanelTab = 'bag' | 'quests' | 'encyclopedia' | 'shop';

interface GamePanelsProps {
  activeTab: GamePanelTab;
  bells: number;
  stamps: number;
  inventory: Record<string, number>;
  caughtIds: Set<string>;
  donatedIds: Set<string>;
  completedQuestIds: Set<string>;
  waterCount: number;
  hasGoldNet: boolean;
  hasGoldRod: boolean;
  onChangeTab: (tab: GamePanelTab) => void;
  onClose: () => void;
  onSellItem: (itemId: string, amount: number) => void;
  onUseItem: (itemId: string) => void;
  onDonateItem: (itemId: string) => void;
  onBuyListing: (listing: ShopListing) => void;
  onVisitParentForQuest: (giver: 'sejong' | 'soheon' | 'jangyeongsil') => void;
  onClaimWaterQuest: (quest: VillagerQuest) => void;
}

export const GamePanels: React.FC<GamePanelsProps> = ({
  activeTab,
  bells,
  stamps,
  inventory,
  caughtIds,
  donatedIds,
  completedQuestIds,
  waterCount,
  hasGoldNet,
  hasGoldRod,
  onChangeTab,
  onClose,
  onSellItem,
  onUseItem,
  onDonateItem,
  onBuyListing,
  onVisitParentForQuest,
  onClaimWaterQuest,
}) => {
  const [selectedBagItem, setSelectedBagItem] = useState<string | null>(null);
  const [dexFilter, setDexFilter] = useState<'all' | ItemCategory>('all');

  const ownedEntries = Object.entries(inventory).filter(([, count]) => count > 0);
  const activeSelectedId =
    selectedBagItem && (inventory[selectedBagItem] ?? 0) > 0
      ? selectedBagItem
      : ownedEntries[0]?.[0] ?? null;
  const activeSelectedMeta = activeSelectedId ? ITEM_CATALOG[activeSelectedId] : null;

  const allCatalogItems = Object.values(ITEM_CATALOG);
  const filteredDexItems =
    dexFilter === 'all'
      ? allCatalogItems
      : allCatalogItems.filter((item) => item.category === dexFilter);

  const tabs: Array<{ id: GamePanelTab; label: string; shortcut: string; icon: React.ReactNode }> = [
    { id: 'bag', label: '왕실 주머니', shortcut: 'B', icon: <Backpack className="h-3.5 w-3.5" /> },
    { id: 'quests', label: '오늘의 부탁', shortcut: 'Q', icon: <ScrollText className="h-3.5 w-3.5" /> },
    { id: 'encyclopedia', label: '왕실 도감', shortcut: 'N', icon: <BookOpen className="h-3.5 w-3.5" /> },
    { id: 'shop', label: '궁중 만물상', shortcut: 'P', icon: <Store className="h-3.5 w-3.5" /> },
  ];

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[84vh] w-[min(860px,96vw)] flex-col overflow-hidden rounded-2xl border-2 border-[#c89f54] bg-[#1a1511] text-[#f5efe6] shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#221b15] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'border-[#e5b869] bg-[#e5b869] text-[#1c150f]'
                      : 'border-white/10 bg-black/25 text-[#dfd2be] hover:border-[#e5b869]/50 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span className="opacity-70 text-[10px]">({tab.shortcut})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-3 tabular-nums text-[#f3dfb4]">
              <span className="flex items-center gap-1 font-semibold">
                <Coins className="h-3.5 w-3.5 text-[#e5b869]" />
                {bells.toLocaleString()} 냥
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="font-semibold">도장 {stamps}개</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="창 닫기"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 text-[#e8dcc8] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* 1. BAG TAB */}
          {activeTab === 'bag' && (
            <div className="grid gap-5 md:grid-cols-[1.35fr_1fr]">
              <div>
                <div className="mb-2.5 flex items-baseline justify-between text-xs text-[#cbbda8]">
                  <span className="font-joseon text-sm font-bold text-[#f4d793]">
                    모은 물건 ({ownedEntries.length}/{INVENTORY_CAPACITY} 칸)
                  </span>
                  <span>물건을 눌러 상세 보기·판매·기증</span>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {Array.from({ length: INVENTORY_CAPACITY }).map((_, idx) => {
                    const entry = ownedEntries[idx];
                    if (!entry) {
                      return (
                        <div
                          key={`empty-${idx}`}
                          className="flex h-20 items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/20 text-[11px] text-white/20"
                        >
                          비어 있음
                        </div>
                      );
                    }
                    const [itemId, count] = entry;
                    const meta = ITEM_CATALOG[itemId];
                    const selected = activeSelectedId === itemId;
                    return (
                      <button
                        key={itemId}
                        type="button"
                        onClick={() => setSelectedBagItem(itemId)}
                        className={`flex h-20 flex-col items-center justify-between rounded-xl border p-2 text-center transition-colors ${
                          selected
                            ? 'border-[#e5b869] bg-[#e5b869]/18 text-white'
                            : 'border-white/12 bg-[#251e18] text-[#e8dcc8] hover:border-[#e5b869]/55'
                        }`}
                      >
                        <div className="flex w-full items-start justify-between text-[10px]">
                          <span className="text-[#cbbda8]">{meta?.categoryKo}</span>
                          <span className="font-bold tabular-nums text-[#f7d486]">x{count}</span>
                        </div>
                        <span className="text-2xl leading-none">{meta?.icon ?? '📦'}</span>
                        <span className="w-full truncate text-[11px] font-medium">
                          {meta?.nameKo ?? itemId}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detail Column */}
              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#231c16] p-4">
                {activeSelectedMeta && activeSelectedId ? (
                  <>
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#e5b869]/40 bg-[#17120e] text-3xl">
                          {activeSelectedMeta.icon}
                        </div>
                        <div>
                          <h3 className="font-joseon text-base font-bold text-[#ffe5a3]">
                            {activeSelectedMeta.nameKo}
                          </h3>
                          <div className="mt-0.5 text-xs text-[#cbbda8] tabular-nums">
                            {activeSelectedMeta.categoryKo} · 보유 {inventory[activeSelectedId]}개 · 상점가{' '}
                            {activeSelectedMeta.sellPrice}냥
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[#dfd3bf]">
                        {activeSelectedMeta.descriptionKo}
                      </p>
                      <div className="mt-3 text-xs text-[#cbbda8]">
                        도감 기증 여부:{' '}
                        <span
                          className={
                            donatedIds.has(activeSelectedId)
                              ? 'font-semibold text-[#97dda0]'
                              : 'font-semibold text-[#e5b869]'
                          }
                        >
                          {donatedIds.has(activeSelectedId) ? '기증 완료' : '미기증 (기증 시 도장 +3)'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-2">
                      {!donatedIds.has(activeSelectedId) && (
                        <button
                          type="button"
                          onClick={() => onDonateItem(activeSelectedId)}
                          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#72ba84]/60 bg-[#2f5d3b] px-3 py-2 text-xs font-bold text-[#e8ffec] hover:bg-[#3a7048]"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>왕실 도감에 1개 기증하기 (+도장 3 · +120냥)</span>
                        </button>
                      )}
                      {activeSelectedMeta.category === 'fruit' && (
                        <button
                          type="button"
                          onClick={() => onUseItem(activeSelectedId)}
                          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#e5b869]/60 bg-[#523d23] px-3 py-2 text-xs font-bold text-[#fff3d6] hover:bg-[#6a4e2c]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>달콤하게 1개 먹기 (+기분 충전 & 도장 +1)</span>
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onSellItem(activeSelectedId, 1)}
                          className="rounded-lg border border-white/15 bg-black/35 px-3 py-2 text-xs font-semibold text-[#f3dfb4] hover:border-[#e5b869]"
                        >
                          1개 팔기 (+{activeSelectedMeta.sellPrice}냥)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onSellItem(activeSelectedId, inventory[activeSelectedId] ?? 1)
                          }
                          className="rounded-lg bg-[#e5b869] px-3 py-2 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
                        >
                          모두 팔기 (+
                          {(
                            activeSelectedMeta.sellPrice * (inventory[activeSelectedId] ?? 1)
                          ).toLocaleString()}
                          냥)
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center text-center text-xs text-[#cbbda8]">
                    주머니가 비어 있어요. 정원에서 나비를 잡거나 연못에서 낚시하고 재료를 주워보세요!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. QUESTS TAB */}
          {activeTab === 'quests' && (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between text-xs text-[#cbbda8]">
                <span className="font-joseon text-sm font-bold text-[#f4d793]">
                  궁궐 가족·장영실의 오늘의 부탁 ({completedQuestIds.size}/{VILLAGER_QUESTS.length})
                </span>
                <span>부탁 물건을 모은 뒤 찾아가 대화하면 보상을 받아요!</span>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {VILLAGER_QUESTS.map((quest) => {
                  const completed = completedQuestIds.has(quest.id);
                  const ownedCount =
                    quest.type === 'water_count'
                      ? waterCount
                      : quest.id === 'q_soheon_butterfly'
                        ? (inventory['swallowtail'] ?? 0) +
                          (inventory['emerald_butterfly'] ?? 0) +
                          (inventory['gold_dragonfly'] ?? 0)
                        : quest.id === 'q_sejong_fish'
                          ? (inventory['pond_crucian'] ?? 0) +
                            (inventory['sweetfish'] ?? 0) +
                            (inventory['royal_koi'] ?? 0) +
                            (inventory['golden_carp'] ?? 0)
                          : quest.requiredItemId
                            ? inventory[quest.requiredItemId] ?? 0
                            : 0;
                  const ready = !completed && ownedCount >= quest.requiredCount;

                  return (
                    <div
                      key={quest.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 ${
                        completed
                          ? 'border-[#61a872]/40 bg-[#1c281f]'
                          : ready
                            ? 'border-[#e5b869] bg-[#2c2217]'
                            : 'border-white/10 bg-[#231c16]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#e5b869]">
                            {quest.giverName}
                          </span>
                          <span className="text-[11px] font-bold tabular-nums text-[#dfd3bf]">
                            {completed
                              ? '완료됨'
                              : ready
                                ? '전달 가능!'
                                : `진행 ${Math.min(ownedCount, quest.requiredCount)}/${quest.requiredCount}`}
                          </span>
                        </div>
                        <h3 className="mt-1 font-joseon text-sm font-bold text-white">
                          {quest.titleKo}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#d4c7b3]">
                          {quest.descriptionKo}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                        <span className="tabular-nums text-[#f3dfb4]">
                          보상: {quest.rewardBells}냥 · 도장 {quest.rewardStamps}개
                        </span>
                        {completed ? (
                          <span className="flex items-center gap-1 font-semibold text-[#95dfa3]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>완료</span>
                          </span>
                        ) : quest.type === 'water_count' && ready ? (
                          <button
                            type="button"
                            onClick={() => onClaimWaterQuest(quest)}
                            className="rounded-lg bg-[#e5b869] px-3 py-1.5 text-xs font-bold text-[#1d150f] hover:bg-[#f2cc7c]"
                          >
                            보상 받기
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onVisitParentForQuest(quest.giver)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                              ready
                                ? 'bg-[#e5b869] text-[#1d150f] hover:bg-[#f2cc7c]'
                                : 'border border-white/15 bg-black/30 text-[#f2e6d3] hover:border-[#e5b869]'
                            }`}
                          >
                            {ready ? '전달하러 가기' : '대화하러 가기'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. ENCYCLOPEDIA TAB */}
          {activeTab === 'encyclopedia' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-[#cbbda8] tabular-nums">
                  <span className="font-joseon text-sm font-bold text-[#f4d793] mr-2">
                    조선 왕실 자연·규방 도감
                  </span>
                  <span>
                    발견 {caughtIds.size}/{allCatalogItems.length} · 기증 {donatedIds.size}/
                    {allCatalogItems.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: '전체' },
                      { id: 'bug', label: '곤충' },
                      { id: 'fish', label: '물고기' },
                      { id: 'material', label: '재료' },
                      { id: 'fruit', label: '과일' },
                      { id: 'craft', label: '규방 작품' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDexFilter(f.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                        dexFilter === f.id
                          ? 'border-[#e5b869] bg-[#e5b869] text-[#1d150f]'
                          : 'border-white/10 bg-black/30 text-[#d8ccb8] hover:border-white/25'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {filteredDexItems.map((item) => {
                  const seen = caughtIds.has(item.id) || (inventory[item.id] ?? 0) > 0;
                  const donated = donatedIds.has(item.id);
                  const canDonate = !donated && (inventory[item.id] ?? 0) > 0;
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between rounded-xl border p-3 ${
                        donated
                          ? 'border-[#7bc98d]/45 bg-[#1b271e]'
                          : seen
                            ? 'border-white/15 bg-[#241d17]'
                            : 'border-white/5 bg-[#16120f] opacity-70'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-[#cbbda8]">
                          <span>{item.categoryKo}</span>
                          <span className={donated ? 'font-bold text-[#95dfa3]' : 'text-[#cbbda8]'}>
                            {donated ? '기증 완료' : seen ? '발견함' : '미발견'}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2.5">
                          <span className="text-2xl">{seen ? item.icon : '❓'}</span>
                          <div>
                            <div className="font-joseon text-sm font-bold text-white">
                              {seen ? item.nameKo : '???'}
                            </div>
                            <div className="text-[11px] tabular-nums text-[#d9c7a3]">
                              {seen ? `${item.sellPrice}냥` : '정원에서 찾아보세요'}
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-[#cfc2ad]">
                          {seen ? item.descriptionKo : '채집·낚시·규방 제작을 통해 도감을 채워보세요.'}
                        </p>
                      </div>
                      {canDonate && (
                        <button
                          type="button"
                          onClick={() => onDonateItem(item.id)}
                          className="mt-2.5 w-full rounded-lg bg-[#386d46] px-2.5 py-1.5 text-[11px] font-bold text-[#ecffef] hover:bg-[#448154]"
                        >
                          도감 기증 (+도장 3 · +120냥)
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SHOP TAB */}
          {activeTab === 'shop' && (
            <div className="space-y-5">
              <div>
                <div className="mb-2.5 flex items-baseline justify-between text-xs text-[#cbbda8]">
                  <span className="font-joseon text-sm font-bold text-[#f4d793]">
                    궁중 만물상 (명품 도구·재료 구매)
                  </span>
                  <span className="tabular-nums text-[#f6d388]">
                    내 엽전: {bells.toLocaleString()} 냥
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {SHOP_LISTINGS.map((listing) => {
                    const alreadyOwned =
                      (listing.kind === 'upgrade_net' && hasGoldNet) ||
                      (listing.kind === 'upgrade_rod' && hasGoldRod);
                    const canAfford = bells >= listing.price;
                    return (
                      <div
                        key={listing.id}
                        className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#241d17] p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#e5b869]/35 bg-[#17120e] text-2xl">
                            {listing.icon}
                          </div>
                          <div>
                            <h3 className="font-joseon text-sm font-bold text-[#ffe39c]">
                              {listing.nameKo}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[#d4c7b3]">
                              {listing.descriptionKo}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                          <span className="text-xs font-bold tabular-nums text-[#f4d793]">
                            {listing.price.toLocaleString()} 냥
                          </span>
                          {alreadyOwned ? (
                            <span className="text-xs font-bold text-[#95dfa3]">보유 중</span>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyListing(listing)}
                              className={`flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                                canAfford
                                  ? 'bg-[#e5b869] text-[#1d150f] hover:bg-[#f2cc7c]'
                                  : 'cursor-not-allowed bg-white/10 text-white/40'
                              }`}
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>{canAfford ? '구매하기' : '엽전 부족'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Sell Section inside Shop */}
              <div className="border-t border-white/10 pt-4">
                <div className="mb-2 flex items-baseline justify-between text-xs text-[#cbbda8]">
                  <span className="font-joseon text-sm font-bold text-[#f4d793]">
                    수확물·작품 바로 팔기
                  </span>
                  <span>주머니 속 나비, 물고기, 규방 작품을 팔아 엽전을 모으세요!</span>
                </div>
                {ownedEntries.length === 0 ? (
                  <p className="text-xs text-[#9c8e7a]">팔 수 있는 물건이 아직 주머니에 없어요.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {ownedEntries.map(([itemId, count]) => {
                      const meta = ITEM_CATALOG[itemId];
                      if (!meta) return null;
                      return (
                        <button
                          key={itemId}
                          type="button"
                          onClick={() => onSellItem(itemId, 1)}
                          className="flex items-center gap-2 rounded-lg border border-white/12 bg-[#231c16] px-3 py-1.5 text-xs text-[#f3e7d2] hover:border-[#e5b869]"
                        >
                          <span>{meta.icon}</span>
                          <span className="font-medium">
                            {meta.nameKo} ({count})
                          </span>
                          <span className="tabular-nums font-bold text-[#e5b869]">
                            +{meta.sellPrice}냥
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
