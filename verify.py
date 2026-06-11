import json
data = json.load(open(r'C:\Users\84470\Desktop\history-app\public\data\textbook.json','r',encoding='utf-8'))
count = 0
total = 0
for l in data['quiz']['lessons']:
    for q in l['questions']:
        total += 1
        if '正确答案' in q['explanation']:
            count += 1
print(f'Total questions: {total}')
print(f'Updated explanations: {count}')
# Check a few samples
for l in data['quiz']['lessons']:
    for q in l['questions']:
        if q['id'] in ['lesson1_q1', 'lesson3_q5', 'lesson20_q16']:
            print(f"\n{q['id']}: {q['explanation']}")
    if l['id'] == 'lesson1':
        break
