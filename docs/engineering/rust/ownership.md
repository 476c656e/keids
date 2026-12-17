# Rust의 소유권과 빌림

Rust에서 `String` 같은 값에는 소유자가 있습니다. `let applied = draft`로 문자열을 이동하면 이후에는 `applied`가 소유합니다. `&draft`를 넘기면 소유권은 그대로 두고 데이터를 읽을 수 있습니다. `&mut draft`를 넘기면 빌린 범위에서 값도 바꿀 수 있습니다. [The Rust Book · 소유권](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) · [참조와 빌림](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html)

## 필터 미리보기는 조건을 빌려 읽기

거래내역 가이드의 **임시 조건 → 미리보기 → 확정** 흐름을 Rust에서 표현한 연습입니다. 화면의 표시 문구를 만드는 함수에는 문자열 참조를, 월을 바꾸는 함수에는 가변 참조를 넘깁니다.

```rust
fn preview_label(month: &str) -> String {
    format!("{month} 조회 조건 미리보기")
}

fn choose_month(draft: &mut String, month: &str) {
    draft.clear();
    draft.push_str(month);
}

fn main() {
    let mut draft = String::from("전체 기간");
    choose_month(&mut draft, "11월");
    println!("{}", preview_label(&draft));

    let applied = draft;
    println!("적용된 월 {applied}");
}
```

`preview_label`이 반환하는 문구와 조회 조건의 원본은 별개의 값입니다. 확정에서는 `draft`를 `applied`로 이동합니다. 이동 뒤 `draft`를 다시 읽는 줄을 넣으면 컴파일러가 알려 줍니다. 시트를 다시 편집하는 코드를 만들 때는 `applied`를 보존한 채 편집용 복사본을 두거나, 월처럼 값의 범위가 제한된 조건을 `Copy` 가능한 타입으로 모델링할 수 있습니다.

## 컴파일러 오류를 설계에 쓰기

함수 호출 뒤에도 같은 값을 읽어야 하면 읽기 참조부터 고려합니다. 변경이 필요한 지점에 가변 참조를 주고 그 참조를 쓰는 범위를 좁힙니다. 여러 곳이 동시에 값을 바꿀 수 있게 만들기 전에 어느 지점에서 임시값이 적용값으로 바뀌는지 정하면, 변경의 소유자가 타입과 함수 이름에 드러납니다. KEIDS의 실제 거래내역 예제에서는 이 흐름을 TypeScript의 적용값과 임시값으로 확인할 수 있습니다. [거래내역 필터 예제](https://design.keikei.dev/#/lab/transactions)
