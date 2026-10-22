import React, { useState } from 'react';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import type { CommonEvent } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface CharacterNameInputProps {
  value: string;
  placeholder?: string;
  suggestions: string[];
  onChange: (value: string) => void;
}

// 角色名称输入框 + 下拉选择（聚焦展示全部角色可滚动，输入时联想过滤）
const CharacterNameInput: React.FC<CharacterNameInputProps> = ({
  value,
  placeholder,
  suggestions,
  onChange
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleInput = (e: CommonEvent) => {
    const nextValue = e.detail.value as string;
    onChange(nextValue);
    setShowSuggestions(true);
  };

  // 延迟隐藏，确保点击建议项的事件先触发
  const handleBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleSelect = (name: string) => {
    onChange(name);
    setShowSuggestions(false);
  };

  return (
    <View className={styles.wrapper}>
      <View className={styles.inputRow}>
        <Input
          className={styles.input}
          value={value}
          placeholder={placeholder || '点击选择或输入角色名称'}
          placeholderClass={styles.placeholder}
          onInput={handleInput}
          onFocus={() => setShowSuggestions(true)}
          onBlur={handleBlur}
        />
        <View
          className={classnames(styles.arrow, showSuggestions && suggestions.length > 0 && styles.arrowOpen)}
          onClick={() => setShowSuggestions((prev) => !prev)}
        >
          <Text className={styles.arrowIcon}>▾</Text>
        </View>
      </View>
      {showSuggestions && suggestions.length > 0 && (
        <View className={styles.suggestions}>
          <ScrollView className={styles.suggestionScroll} scrollY>
            {suggestions.map((name) => (
              <View key={name} className={styles.suggestionItem} onClick={() => handleSelect(name)}>
                <Text>{name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

export default CharacterNameInput;
